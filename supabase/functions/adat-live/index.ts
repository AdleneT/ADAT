// Fonction serveur ADAT : lit les chiffres d'une application (GET <url>/stats/kpis) avec la clé
// gardée dans le coffre adat_secrets. La clé ne quitte jamais le serveur.
// Appel : POST /functions/v1/adat-live {ws, name} avec le jeton de l'utilisateur connecté.
import { createClient } from 'npm:@supabase/supabase-js@2';

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const json = (b: unknown, status = 200) =>
  new Response(JSON.stringify(b), { status, headers: { ...cors, 'Content-Type': 'application/json' } });

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return json({ error: 'méthode non autorisée' }, 405);
  try {
    const { ws, name } = await req.json();
    if (typeof ws !== 'string' || typeof name !== 'string') return json({ error: 'requête invalide' }, 400);
    const url = Deno.env.get('SUPABASE_URL')!;
    // 1. L'utilisateur est-il membre de l'espace (avec double authentification si activée) ?
    const asUser = createClient(url, Deno.env.get('SUPABASE_ANON_KEY')!, {
      global: { headers: { Authorization: req.headers.get('Authorization') ?? '' } },
    });
    const { data: ok, error } = await asUser.rpc('adat_is_member', { w: ws });
    if (error || ok !== true) return json({ error: 'accès refusé' }, 403);
    // 2. Lecture de la clé dans le coffre (réservé au serveur).
    const admin = createClient(url, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
    const { data: s } = await admin.from('adat_secrets').select('url,key').eq('ws', ws).eq('name', name).maybeSingle();
    if (!s) return json({ error: 'API non reliée' }, 404);
    // 3. Appel de l'API de l'application (chemin fixe, https seulement).
    const r = await fetch(s.url.replace(/\/+$/, '') + '/stats/kpis', {
      headers: { Authorization: 'Bearer ' + s.key },
      signal: AbortSignal.timeout(10000),
    });
    if (!r.ok) {
      const msg = r.status === 401 ? 'clé refusée' : r.status === 404 ? 'accès non activé sur le serveur (STATS_API_KEY)' : 'erreur ' + r.status;
      return json({ error: msg }, 502);
    }
    return json(await r.json());
  } catch (e) {
    return json({ error: 'serveur de l’application injoignable' }, 502);
  }
});
