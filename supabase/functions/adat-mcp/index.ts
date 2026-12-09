// Serveur MCP d'ADAT (protocole MCP, transport HTTP « streamable », réponses JSON).
// Adresse : https://<projet>.supabase.co/functions/v1/adat-mcp
// Jeton personnel (créé dans Réglages › Cloud, expire après 30 à 365 jours) :
//   en-tête « Authorization: Bearer adat_… » (conseillé), ou à la fin de l'adresse (…/adat-mcp/adat_…).
// Les droits sont ceux du membre : rôle de l'espace (admin, membre, lecture), rôle sur mesure
// (droit « modifier ») et fiches réservées. Les écritures gardent 30 jours d'historique.
import { createClient } from 'npm:@supabase/supabase-js@2';

const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, content-type, mcp-session-id, mcp-protocol-version',
  'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
};
const out = (b: unknown, status = 200) =>
  new Response(b === null ? null : JSON.stringify(b), { status, headers: { ...cors, 'Content-Type': 'application/json' } });

type Who = { ws: string; email: string; member: string; role: string; recKeys: string[] };
const uid = () => Math.random().toString(36).slice(2, 10);
const today = () => new Date().toISOString().slice(0, 10);
const low = (s: unknown) => String(s ?? '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const has = (o: unknown, q: string) => low(JSON.stringify(o)).includes(low(q));

async function sha256(s: string) {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
}
// Jeton : en-tête Authorization (conseillé) ou dernier segment de l'adresse. Refusé s'il a expiré.
function tokenOf(req: Request) {
  const h = (req.headers.get('authorization') || '').match(/^Bearer\s+(adat_[0-9a-f]{64})$/i);
  if (h) return h[1];
  return new URL(req.url).pathname.split('/').filter(Boolean).pop() || '';
}
async function whoFromToken(tok: string): Promise<Who | null> {
  if (!/^adat_[0-9a-f]{64}$/.test(tok)) return null;
  const { data: t } = await db.from('adat_tokens').select('id,ws,email,expires_at').eq('hash', await sha256(tok)).maybeSingle();
  if (!t || (t.expires_at && Date.parse(t.expires_at) < Date.now())) return null;
  const { data: m } = await db.from('adat_members').select('member,role').eq('ws', t.ws).eq('email', t.email).maybeSingle();
  if (!m) return null;
  const { data: w } = await db.from('adat_workspaces').select('rec_keys').eq('id', t.ws).maybeSingle();
  await db.from('adat_tokens').update({ last_used: new Date().toISOString() }).eq('id', t.id);
  return { ws: t.ws, email: t.email, member: m.member, role: m.role, recKeys: (w?.rec_keys as string[]) || [] };
}

/* --- Données : fiches (adat_records, une ligne par fiche) ou rubriques (adat_docs) si l'espace n'est pas migré --- */
const BY = (w: Who) => 'claude:' + w.email;
async function readDoc(ws: string, k: string) {
  const { data } = await db.from('adat_docs').select('data,updated_at').eq('ws', ws).eq('k', k).maybeSingle();
  return data;
}
const visible = (w: Who, r: any) => !r.acl || w.role === 'admin' || r.created_by === w.member || r.acl.includes(w.member);
// Liste d'une rubrique (« c », « tasks », « desk », « gm.projets »…), limitée aux fiches visibles par le membre.
async function list(w: Who, k: string): Promise<any[]> {
  if (w.recKeys.includes(k)) {
    const out: any[] = [];
    for (let off = 0; ; off += 1000) {
      const { data, error } = await db.from('adat_records').select('data,acl,created_by').eq('ws', w.ws).eq('k', k).eq('deleted', false)
        .order('pos').range(off, off + 999);
      if (error) throw new Error(error.message);
      out.push(...(data || []).filter((r) => visible(w, r)).map((r) => r.data));
      if (!data || data.length < 1000) break;
    }
    return out;
  }
  if (k.startsWith('gm.')) return ((await readDoc(w.ws, 'gm'))?.data || {})[k.slice(3)] || [];
  const v = (await readDoc(w.ws, k))?.data;
  return Array.isArray(v) ? v : [];
}
async function canWrite(w: Who, k: string) {
  if (w.role === 'lecture') return false;
  const { data } = await db.rpc('adat_key_ok_m', { w: w.ws, mem: w.member, dbrole: w.role, k, mode: 'write' });
  return data !== false;
}
// Modifie une liste : fn reçoit une copie ; seules les fiches changées ou ajoutées sont écrites.
async function change(w: Who, k: string, fn: (v: any[]) => unknown) {
  if (!(await canWrite(w, k))) throw new Error(w.role === 'lecture' ? 'Votre accès est en lecture seule.' : 'Votre rôle ne permet pas de modifier ces données.');
  if (w.recKeys.includes(k)) {
    const before = await list(w, k);
    const old = new Map(before.map((x) => [String(x.id), JSON.stringify(x)]));
    const v = structuredClone(before);
    const res = fn(v);
    const { data: last } = await db.from('adat_records').select('pos').eq('ws', w.ws).eq('k', k).order('pos', { ascending: false }).limit(1).maybeSingle();
    let pos = (last?.pos as number) || 0;
    for (const x of v) {
      const id = String(x.id), was = old.get(id);
      if (was === JSON.stringify(x)) continue;
      const row: any = { ws: w.ws, k, id, data: x, updated_by: BY(w) };
      if (was === undefined) { row.pos = ++pos; row.created_by = w.member; }
      const { error } = was === undefined
        ? await db.from('adat_records').insert(row)
        : await db.from('adat_records').update({ data: x, updated_by: BY(w) }).eq('ws', w.ws).eq('k', k).eq('id', id);
      if (error) throw new Error(error.message);
    }
    return res;
  }
  // Espace pas encore migré : réécriture de la rubrique avec contrôle de version.
  const dk = k.startsWith('gm.') ? 'gm' : k, sub = k.startsWith('gm.') ? k.slice(3) : '';
  for (let i = 0; i < 4; i++) {
    const row = await readDoc(w.ws, dk);
    const whole: any = structuredClone(row?.data ?? (sub ? {} : []));
    const v = sub ? (whole[sub] = whole[sub] || []) : whole;
    const res = fn(v);
    if (row) {
      const { data } = await db.from('adat_docs').update({ data: whole, updated_by: BY(w) })
        .eq('ws', w.ws).eq('k', dk).eq('updated_at', row.updated_at).select('k');
      if (data && data.length) return res;
    } else {
      const { error } = await db.from('adat_docs').insert({ ws: w.ws, k: dk, data: whole, updated_by: BY(w) });
      if (!error) return res;
    }
  }
  throw new Error('La rubrique est modifiée en ce moment par quelqu’un d’autre, réessayez.');
}

/* --- Outils --- */
const S = (props: Record<string, unknown>, required: string[] = []) => ({ type: 'object', properties: props, required });
const str = (d: string) => ({ type: 'string', description: d });
const ST: Record<string, string> = { todo: 'À démarrer', run: 'En cours', pause: 'En pause', done: 'Terminé' };
const pc = (p: any) => { const ms = p.ms || []; return ms.length ? Math.round((100 * ms.filter((m: any) => m.done).length) / ms.length) : 0; };
const findBy = (list: any[], ref: string, label: string) => {
  const r = list.find((x) => x.id === ref) || list.find((x) => low(x[label]) === low(ref)) || list.filter((x) => low(x[label]).includes(low(ref)))[0];
  if (!r) throw new Error('Introuvable : ' + ref);
  return r;
};
const pick = (o: any, keys: string[]) => Object.fromEntries(keys.filter((k) => o[k] !== undefined).map((k) => [k, o[k]]));
const CF = ['soc', 'nom', 'mail', 'tel', 'ville', 'adr', 'cp', 'notes'];
const PF = ['t', 'tag', 'st', 'u', 'start', 'end', 'budget', 'note', 'cid'];

const TOOLS: Record<string, { d: string; s: unknown; w?: boolean; run: (w: Who, a: any) => Promise<unknown> }> = {
  apercu: {
    d: "Vue d'ensemble de l'espace ADAT : équipe, nombre de clients, projets avec avancement, tâches ouvertes.",
    s: S({}),
    run: async (w) => {
      const [c, projets, tasks, team] = await Promise.all([list(w, 'c'), list(w, 'gm.projets'), list(w, 'tasks'), db.from('adat_members').select('member,role').eq('ws', w.ws)]);
      return {
        espace: w.ws, vous: { membre: w.member, role: w.role }, equipe: team.data, clients: (c as any[]).length,
        projets: projets.map((p: any) => ({ id: p.id, nom: p.t, statut: ST[p.st] || p.st, avancement: pc(p) + ' %', echeance: p.end || null })),
        taches_ouvertes: (tasks as any[]).filter((t) => !t.done).length,
      };
    },
  },
  chercher: {
    d: 'Cherche un mot dans les clients, projets, notes et tâches.',
    s: S({ texte: str('Mot ou expression à chercher') }, ['texte']),
    run: async (w, a) => {
      const [c, projets, desk, tasks] = await Promise.all([list(w, 'c'), list(w, 'gm.projets'), list(w, 'desk'), list(w, 'tasks')]);
      const q = String(a.texte);
      return {
        clients: (c as any[]).filter((x) => has(x, q)).map((x) => ({ id: x.id, societe: x.soc, contact: x.nom })),
        projets: projets.filter((x: any) => has(x, q)).map((x: any) => ({ id: x.id, nom: x.t })),
        notes: (desk as any[]).filter((x) => x.type === 'note' && has(x, q)).map((x) => ({ id: x.id, titre: x.name, auteur: x.owner })),
        taches: (tasks as any[]).filter((x) => has(x, q)).map((x) => ({ id: x.id, tache: x.t, faite: x.done })),
      };
    },
  },
  lister_clients: {
    d: 'Liste les clients (filtre facultatif).', s: S({ filtre: str('Texte à filtrer (facultatif)') }),
    run: async (w, a) => (await list(w, 'c')).filter((x) => !a.filtre || has(x, a.filtre)).map((x) => pick(x, ['id', ...CF])),
  },
  lire_client: {
    d: 'Fiche complète d’un client, avec ses projets.', s: S({ client: str('Id ou nom de la société') }, ['client']),
    run: async (w, a) => {
      const c = findBy(await list(w, 'c'), a.client, 'soc');
      return { ...c, projets: (await list(w, 'gm.projets')).filter((p: any) => p.cid === c.id).map((p: any) => ({ id: p.id, nom: p.t, statut: ST[p.st] })) };
    },
  },
  creer_client: {
    d: 'Ajoute un client.', w: true,
    s: S({ soc: str('Société'), nom: str('Nom du contact'), mail: str('E-mail'), tel: str('Téléphone'), ville: str('Ville'), notes: str('Notes') }, ['soc']),
    run: (w, a) => change(w, 'c', (c) => { const x = { id: uid(), ...pick(a, CF), cf: {} }; c.push(x); return x; }),
  },
  modifier_client: {
    d: 'Modifie les champs d’un client (seuls les champs fournis changent).', w: true,
    s: S({ client: str('Id ou nom de la société'), soc: str('Société'), nom: str('Contact'), mail: str('E-mail'), tel: str('Téléphone'), ville: str('Ville'), notes: str('Notes') }, ['client']),
    run: (w, a) => change(w, 'c', (c) => { const x = findBy(c, a.client, 'soc'); Object.assign(x, pick(a, CF)); return x; }),
  },
  lister_projets: {
    d: 'Liste les projets avec statut, responsable, échéance et avancement.', s: S({ filtre: str('Texte à filtrer (facultatif)') }),
    run: async (w, a) => (await list(w, 'gm.projets')).filter((p: any) => !a.filtre || has(p, a.filtre))
      .map((p: any) => ({ id: p.id, nom: p.t, sous_titre: p.tag, statut: ST[p.st] || p.st, responsable: p.u, echeance: p.end, avancement: pc(p) + ' %' })),
  },
  lire_projet: {
    d: 'Détail d’un projet : description, jalons (avec leur numéro), indicateurs.', s: S({ projet: str('Id ou nom du projet') }, ['projet']),
    run: async (w, a) => {
      const p = findBy(await list(w, 'gm.projets'), a.projet, 't');
      return { ...pick(p, ['id', ...PF, 'kpis']), statut: ST[p.st], avancement: pc(p) + ' %', jalons: (p.ms || []).map((m: any, i: number) => ({ n: i + 1, ...m })) };
    },
  },
  creer_projet: {
    d: 'Crée un projet. Statut : todo, run, pause ou done. Responsable : identifiant du membre (cam, hug, ine, mal).', w: true,
    s: S({ t: str('Nom du projet'), tag: str('Sous-titre'), st: str('Statut'), u: str('Responsable'), end: str('Échéance AAAA-MM-JJ'), note: str('Description') }, ['t']),
    run: (w, a) => change(w, 'gm.projets', (projets) => {
      const p = { id: uid(), cid: '', st: 'todo', phase: '', start: today(), end: '', budget: 0, note: '', created: today(), kpis: [], ms: [], u: w.member, ...pick(a, PF) };
      projets.push(p); return p;
    }),
  },
  modifier_projet: {
    d: 'Modifie un projet (seuls les champs fournis changent).', w: true,
    s: S({ projet: str('Id ou nom du projet'), t: str('Nom'), tag: str('Sous-titre'), st: str('Statut : todo, run, pause, done'), u: str('Responsable'), end: str('Échéance AAAA-MM-JJ'), note: str('Description') }, ['projet']),
    run: (w, a) => change(w, 'gm.projets', (projets) => { const p = findBy(projets, a.projet, 't'); Object.assign(p, pick({ ...a, projet: undefined }, PF)); return pick(p, ['id', ...PF]); }),
  },
  ajouter_jalon: {
    d: 'Ajoute un jalon (objectif) à un projet.', w: true,
    s: S({ projet: str('Id ou nom du projet'), texte: str('Le jalon'), date: str('Date AAAA-MM-JJ (facultatif)'), qui: str('Membre responsable (facultatif)') }, ['projet', 'texte']),
    run: (w, a) => change(w, 'gm.projets', (projets) => { const p = findBy(projets, a.projet, 't'); p.ms = p.ms || []; p.ms.push({ t: a.texte, d: a.date || '', u: a.qui || '', done: false, dd: '' }); return { projet: p.t, jalons: p.ms.length, avancement: pc(p) + ' %' }; }),
  },
  cocher_jalon: {
    d: 'Marque un jalon comme fait (ou non fait). Le jalon se désigne par son numéro (voir lire_projet) ou son texte.', w: true,
    s: S({ projet: str('Id ou nom du projet'), jalon: str('Numéro ou texte du jalon'), fait: { type: 'boolean', description: 'true = fait (par défaut)' } }, ['projet', 'jalon']),
    run: (w, a) => change(w, 'gm.projets', (projets) => {
      const p = findBy(projets, a.projet, 't'); const ms = p.ms || [];
      const m = /^\d+$/.test(String(a.jalon)) ? ms[+a.jalon - 1] : ms.find((x: any) => low(x.t).includes(low(a.jalon)));
      if (!m) throw new Error('Jalon introuvable : ' + a.jalon);
      m.done = a.fait !== false; m.dd = m.done ? today() : ''; return { projet: p.t, jalon: m.t, fait: m.done, avancement: pc(p) + ' %' };
    }),
  },
  lister_notes: {
    d: 'Liste les notes du bureau (titre, auteur, début du texte).', s: S({ filtre: str('Texte à filtrer (facultatif)') }),
    run: async (w, a) => (await list(w, 'desk')).filter((x) => x.type === 'note' && (!a.filtre || has(x, a.filtre)))
      .map((x) => ({ id: x.id, titre: x.name, auteur: x.owner, extrait: String(x.text || '').slice(0, 160) })),
  },
  lire_note: {
    d: 'Texte complet d’une note.', s: S({ note: str('Id ou titre de la note') }, ['note']),
    run: async (w, a) => { const n = findBy((await list(w, 'desk')).filter((x) => x.type === 'note'), a.note, 'name'); return { id: n.id, titre: n.name, auteur: n.owner, texte: n.text }; },
  },
  creer_note: {
    d: 'Crée une note sur le bureau du membre connecté.', w: true, s: S({ titre: str('Titre'), texte: str('Contenu') }, ['titre']),
    run: (w, a) => change(w, 'desk', (d) => { const n = { id: uid(), type: 'note', name: a.titre, text: a.texte || '', x: null, y: null, parent: null, owner: w.member }; d.push(n); return { id: n.id, titre: n.name }; }),
  },
  modifier_note: {
    d: 'Modifie le titre ou le texte d’une note. Pour ajouter à la fin, utilisez ajouter=true.', w: true,
    s: S({ note: str('Id ou titre'), titre: str('Nouveau titre'), texte: str('Nouveau texte'), ajouter: { type: 'boolean', description: 'Ajoute le texte à la fin au lieu de remplacer' } }, ['note']),
    run: (w, a) => change(w, 'desk', (d) => {
      const n = findBy(d.filter((x: any) => x.type === 'note'), a.note, 'name');
      if (a.titre) n.name = a.titre; if (a.texte != null) n.text = a.ajouter ? (n.text ? n.text + '\n' : '') + a.texte : a.texte;
      return { id: n.id, titre: n.name };
    }),
  },
  lister_taches: {
    d: 'Liste les tâches (par défaut celles qui ne sont pas faites).', s: S({ qui: str('Membre (facultatif)'), toutes: { type: 'boolean', description: 'Inclure les tâches faites' } }),
    run: async (w, a) => (await list(w, 'tasks')).filter((t) => (a.toutes || !t.done) && (!a.qui || t.o === a.qui)).map((t) => ({ id: t.id, tache: t.t, pour: t.o, echeance: t.due, faite: t.done })),
  },
  creer_tache: {
    d: 'Crée une tâche.', w: true, s: S({ texte: str('La tâche'), echeance: str('Date AAAA-MM-JJ'), qui: str('Membre (par défaut vous)') }, ['texte']),
    run: (w, a) => change(w, 'tasks', (t) => { const x = { id: uid(), t: a.texte, due: a.echeance || today(), o: a.qui || w.member, done: false }; t.push(x); return x; }),
  },
  terminer_tache: {
    d: 'Marque une tâche comme faite.', w: true, s: S({ tache: str('Id ou texte de la tâche') }, ['tache']),
    run: (w, a) => change(w, 'tasks', (t) => { const x = findBy(t, a.tache, 't'); x.done = true; return x; }),
  },
};

const VERSIONS = ['2025-06-18', '2025-03-26', '2024-11-05'];
async function handle(who: Who, m: any) {
  const ok = (result: unknown) => ({ jsonrpc: '2.0', id: m.id, result });
  switch (m.method) {
    case 'initialize':
      return ok({
        protocolVersion: VERSIONS.includes(m.params?.protocolVersion) ? m.params.protocolVersion : VERSIONS[0],
        capabilities: { tools: {} },
        serverInfo: { name: 'ADAT', version: '1.1.0' },
        instructions: `CRM ADAT de l'espace « ${who.ws} ». Vous agissez au nom de ${who.email} (membre ${who.member}, rôle ${who.role}). Commencez par « apercu ». Les modifications apparaissent en direct chez toute l'équipe et sont conservées 30 jours dans l'historique.`,
      });
    case 'ping': return ok({});
    case 'tools/list':
      return ok({ tools: Object.entries(TOOLS).filter(([, t]) => !t.w || who.role !== 'lecture').map(([name, t]) => ({ name, description: t.d, inputSchema: t.s, annotations: { readOnlyHint: !t.w } })) });
    case 'tools/call': {
      const t = TOOLS[m.params?.name];
      if (!t) return { jsonrpc: '2.0', id: m.id, error: { code: -32602, message: 'Outil inconnu' } };
      try {
        const r = await t.run(who, m.params.arguments || {});
        return ok({ content: [{ type: 'text', text: JSON.stringify(r, null, 1) }] });
      } catch (e) {
        return ok({ content: [{ type: 'text', text: (e as Error).message }], isError: true });
      }
    }
    default:
      return m.id === undefined ? null : { jsonrpc: '2.0', id: m.id, error: { code: -32601, message: 'Méthode non prise en charge' } };
  }
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  const who = await whoFromToken(tokenOf(req));
  if (!who) return out({ jsonrpc: '2.0', id: null, error: { code: -32001, message: 'Jeton ADAT invalide, expiré ou révoqué : créez-en un nouveau dans ADAT › Réglages › Cloud.' } }, 401);
  if (req.method !== 'POST') return new Response(null, { status: 405, headers: { ...cors, Allow: 'POST' } });
  let body: any;
  try { body = await req.json(); } catch { return out({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'JSON invalide' } }, 400); }
  if (Array.isArray(body)) {
    const res = (await Promise.all(body.map((m) => handle(who, m)))).filter(Boolean);
    return res.length ? out(res) : new Response(null, { status: 202, headers: cors });
  }
  const r = await handle(who, body);
  return r ? out(r) : new Response(null, { status: 202, headers: cors });
});
