// Fonction serveur ADAT : envoie les e-mails de la file adat_mail_queue avec Brevo ou Resend (offres gratuites).
// Appelée toutes les 5 minutes par pg_cron (en-tête x-adat-cron, secret du coffre Supabase),
// ou tout de suite par l'appli après un e-mail client (jeton de l'utilisateur connecté).
//
// Secrets de la fonction (Edge Functions › Secrets), un seul fournisseur suffit :
//   BREVO_API_KEY    clé d'API Brevo (gratuit, 300 e-mails par jour, SANS nom de domaine :
//                    l'expéditeur est une adresse e-mail validée dans Brevo › Senders).
//   RESEND_API_KEY   clé d'API Resend (gratuit, 100 par jour ; sans domaine vérifié, n'écrit qu'à l'adresse du compte).
//   ADAT_MAIL_FROM   expéditeur, ex. « YOLOAD <adresse@gmail.com> » (adresse validée chez Brevo, ou domaine vérifié chez Resend).
// Verify JWT : désactivé (le contrôle est fait ici).
import { createClient } from 'npm:@supabase/supabase-js@2';

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const json = (b: unknown, status = 200) =>
  new Response(JSON.stringify(b), { status, headers: { ...cors, 'Content-Type': 'application/json' } });
const URL_ = Deno.env.get('SUPABASE_URL')!;
const db = createClient(URL_, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));

// Mise en forme sobre : texte, liens cliquables, pied de page.
function html(body: string, brand: string) {
  const t = esc(body).replace(/(https:\/\/[^\s<]+)/g, '<a href="$1" style="color:#0a64d6">$1</a>').replace(/\n/g, '<br>');
  return `<!doctype html><html lang="fr"><body style="margin:0;background:#f4f5f7;padding:24px;font:15px/1.55 -apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#1d1d1f">
<div style="max-width:560px;margin:0 auto;background:#fff;border-radius:14px;padding:28px 28px 20px;border:1px solid #e5e5ea">${t}
<p style="margin:28px 0 0;font-size:12px;color:#86868b">${esc(brand)} · envoyé par ADAT</p></div></body></html>`;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return json({ error: 'méthode non autorisée' }, 405);
  // 1. Qui appelle ? pg_cron (secret du coffre) ou un membre connecté (pour son espace seulement).
  let only: string[] | null = null;
  const cron = req.headers.get('x-adat-cron');
  if (cron) {
    const { data } = await db.rpc('adat_cron_check', { s: cron });
    if (data !== true) return json({ error: 'accès refusé' }, 403);
  } else {
    const jwt = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
    const { data: u } = await db.auth.getUser(jwt);
    const email = u?.user?.email?.toLowerCase();
    if (!email) return json({ error: 'accès refusé' }, 403);
    const { data: m } = await db.from('adat_members').select('ws').eq('email', email);
    const mine: string[] = (m || []).map((x: any) => x.ws);
    if (!mine.length) return json({ error: 'accès refusé' }, 403);
    only = mine;
  }
  const brevo = Deno.env.get('BREVO_API_KEY'), key = Deno.env.get('RESEND_API_KEY');
  if (!brevo && !key) return json({ error: 'BREVO_API_KEY ou RESEND_API_KEY manquante : les e-mails attendent dans la file.' }, 503);
  const from = Deno.env.get('ADAT_MAIL_FROM') || 'ADAT <onboarding@resend.dev>';
  const fromEmail = (from.match(/<([^>]+)>/) || [, from])[1]!.trim();

  // 2. Limite de l'offre gratuite : 300 par jour chez Brevo, 100 chez Resend (avec une marge).
  const daily = brevo ? 290 : 95;
  const since = new Date(Date.now() - 864e5).toISOString();
  const { count } = await db.from('adat_mail_queue').select('id', { count: 'exact', head: true }).gte('sent_at', since);
  const room = Math.max(0, daily - (count || 0));
  let q = db.from('adat_mail_queue').select('*').is('sent_at', null).lt('tries', 5).order('created_at').limit(Math.min(room, 40));
  if (only) q = q.in('ws', only);
  const { data: rows } = room ? await q : { data: [] };
  const names: Record<string, string> = {};
  let sent = 0, failed = 0;
  for (const m of rows || []) {
    if (!(m.ws in names)) {
      const { data: w } = await db.from('adat_workspaces').select('name').eq('id', m.ws).maybeSingle();
      names[m.ws] = w?.name || m.ws;
    }
    const brand = names[m.ws];
    const name = m.kind === 'client' ? brand.replace(/[<>"]/g, '') : (from.match(/^([^<]+)</) || [, 'ADAT'])[1]!.trim();
    const r = brevo ? await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: { 'api-key': brevo, 'Content-Type': 'application/json', accept: 'application/json' },
      body: JSON.stringify({
        sender: { name, email: fromEmail }, to: [{ email: m.to_email }], subject: m.subject,
        textContent: m.body, htmlContent: html(m.body, brand), ...(m.reply_to ? { replyTo: { email: m.reply_to } } : {}),
      }),
      signal: AbortSignal.timeout(15000),
    }).catch((e) => ({ ok: false, status: 0, json: async () => ({ message: String(e) }) }) as any) : await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json', 'Idempotency-Key': 'adat-' + m.id },
      body: JSON.stringify({
        from: m.kind === 'client' ? from.replace(/^[^<]*</, brand.replace(/[<>"]/g, '') + ' <') : from,
        to: [m.to_email], subject: m.subject, text: m.body, html: html(m.body, brand),
        ...(m.reply_to ? { reply_to: m.reply_to } : {}),
      }),
      signal: AbortSignal.timeout(15000),
    }).catch((e) => ({ ok: false, status: 0, json: async () => ({ message: String(e) }) }) as any);
    const j = await r.json().catch(() => ({}));
    if (r.ok) {
      sent++;
      await db.from('adat_mail_queue').update({ sent_at: new Date().toISOString(), provider_id: j.id || j.messageId || null, error: null, tries: m.tries + 1 }).eq('id', m.id);
    } else {
      failed++;
      await db.from('adat_mail_queue').update({ error: String(j.message || j.name || 'erreur ' + r.status).slice(0, 300), tries: r.status === 429 ? m.tries : m.tries + 1 }).eq('id', m.id);
      if (r.status === 429) break; // trop d'envois d'un coup : la suite partira au prochain passage
    }
    // E-mail client : statut du message dans Messages clients (envoyé ou échec).
    if (m.kind === 'client' && m.ref?.k === 'inbox' && m.ref?.id && (r.ok || m.tries + 1 >= 5)) {
      const { data: rec } = await db.from('adat_records').select('data').eq('ws', m.ws).eq('k', 'inbox').eq('id', m.ref.id).maybeSingle();
      if (rec?.data?.m) {
        const msg = rec.data.m.find((x: any) => x.id === m.ref.mid);
        if (msg) {
          msg.st = r.ok ? 'sent' : 'err';
          await db.from('adat_records').update({ data: rec.data, updated_by: 'automatisation' }).eq('ws', m.ws).eq('k', 'inbox').eq('id', m.ref.id);
        }
      }
    }
  }
  return json({ sent, failed, waiting: (rows || []).length - sent - failed });
});
