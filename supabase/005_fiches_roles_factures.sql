-- ADAT : une ligne par fiche, rôles sur mesure vérifiés par la base, factures en ajout seul (9 déc. 2026).
-- À exécuter après 004_mcp.sql, en une fois, dans SQL Editor. Ne supprime aucune donnée :
-- une copie complète de adat_docs est gardée dans adat_docs_avant_005 avant la migration.
--
-- Ce qui change :
--  1. adat_records : chaque contact, affaire, tâche, facture, projet, note… est une ligne.
--     Les rubriques « réglages » (marque, entreprise, rôles, préférences…) restent dans adat_docs.
--  2. Les droits des rôles sur mesure (Réglages › Équipe) sont vérifiés par la base :
--     modifier, supprimer, émettre des factures, voir les factures, réglages, modules.
--  3. Droits par fiche : une fiche peut être réservée à certains membres (champ acl).
--  4. Une facture ou un avoir émis ne peut plus être modifié ni supprimé, même en SQL par l'appli ;
--     chaque émission est inscrite dans un registre chaîné (empreinte SHA-256) en ajout seul.
--  5. Historique de 30 jours par fiche, restauration par l'admin.

-- 0. Copie de sécurité (une seule fois).
do $$ begin
  if to_regclass('public.adat_docs_avant_005') is null then
    create table public.adat_docs_avant_005 as select *, now() as copie_le from public.adat_docs;
    alter table public.adat_docs_avant_005 enable row level security;
    revoke all on public.adat_docs_avant_005 from anon, authenticated;
  end if;
end $$;

alter table public.adat_workspaces add column if not exists rec_keys text[] not null default '{}';
grant select on public.adat_workspaces to authenticated;

-- 1. Qui suis-je dans l'espace (identifiant du membre) ; rôle sur mesure ; droits.
create or replace function public.adat_me(w text) returns text
language sql stable security definer set search_path = '' as $$
  select m.member from public.adat_members m
  where m.ws = w and m.email = lower(coalesce(auth.jwt() ->> 'email', '')) and public.adat_is_member(w)
$$;

-- Droit p d'un membre (mem) ayant le rôle de base dbrole, d'après les rubriques roles et roleDefs.
-- admin : tout ; lecture : rien qui écrive ; membre : selon son rôle sur mesure (sans définition = autorisé).
create or replace function public.adat_can_m(w text, mem text, dbrole text, p text) returns boolean
language plpgsql stable security definer set search_path = '' as $$
declare r text; def jsonb;
begin
  if dbrole is null then return false; end if;
  if dbrole = 'admin' then return true; end if;
  if dbrole = 'lecture' then return p in ('seeInv', 'dash'); end if;
  select d.data ->> mem into r from public.adat_docs d where d.ws = w and d.k = 'roles';
  select d.data -> r into def from public.adat_docs d where d.ws = w and d.k = 'roleDefs';
  if r is null or def is null or jsonb_typeof(def) <> 'object' then return true; end if;  -- sans définition : autorisé, comme dans l'appli
  return coalesce(def ->> p, '0') in ('1', 'true');
end $$;
create or replace function public.adat_can(w text, p text) returns boolean
language sql stable security definer set search_path = '' as $$
  select public.adat_can_m(w, public.adat_me(w), public.adat_role(w), p)
$$;

-- Droit nécessaire pour lire ou écrire une rubrique.
create or replace function public.adat_key_perm(k text, mode text) returns text
language sql immutable set search_path = '' as $$
  select case
    when mode = 'read' then case when k in ('docs', 'recv', 'seq') then 'seeInv' end
    when k in ('roles', 'roleDefs', 'roleN') then 'admin'
    when k in ('co', 'brand', 'accent', 'cf', 'pipes', 'rules', 'objs', 'auto', 'sync') then 'settings'
    when k = 'mods' then 'store'
    when k in ('prefs', 'notifs', 'desk', 'timers', '_chat', 'me', 'v') then 'self'
    else 'write'
  end
$$;
create or replace function public.adat_key_ok_m(w text, mem text, dbrole text, k text, mode text) returns boolean
language sql stable security definer set search_path = '' as $$
  select case public.adat_key_perm(k, mode)
    when 'admin' then dbrole = 'admin'
    when 'self' then dbrole in ('admin', 'membre')
    when 'write' then dbrole in ('admin', 'membre') and public.adat_can_m(w, mem, dbrole, 'write')
    when 'settings' then public.adat_can_m(w, mem, dbrole, 'settings') and dbrole in ('admin', 'membre')
    when 'store' then public.adat_can_m(w, mem, dbrole, 'store') and dbrole in ('admin', 'membre')
    when 'seeInv' then public.adat_can_m(w, mem, dbrole, 'seeInv')
    else true
  end
$$;
create or replace function public.adat_key_ok(w text, k text, mode text) returns boolean
language sql stable security definer set search_path = '' as $$
  select public.adat_is_member(w) and public.adat_key_ok_m(w, public.adat_me(w), public.adat_role(w), k, mode)
$$;
revoke all on function public.adat_me(text), public.adat_can_m(text,text,text,text), public.adat_can(text,text),
  public.adat_key_ok_m(text,text,text,text,text), public.adat_key_ok(text,text,text) from public;
grant execute on function public.adat_me(text), public.adat_can(text,text), public.adat_key_ok(text,text,text) to authenticated;
grant execute on function public.adat_can_m(text,text,text,text), public.adat_key_ok_m(text,text,text,text,text) to service_role;
grant execute on function public.adat_key_perm(text,text) to authenticated, service_role;

-- 2. Les rubriques réglages (adat_docs) suivent les mêmes droits.
drop policy if exists "membres lisent les données" on public.adat_docs;
create policy "membres lisent les données" on public.adat_docs
  for select to authenticated using (public.adat_key_ok(ws, k, 'read'));
drop policy if exists "membres ajoutent des données" on public.adat_docs;
create policy "membres ajoutent des données" on public.adat_docs
  for insert to authenticated with check (public.adat_key_ok(ws, k, 'write'));
drop policy if exists "membres modifient les données" on public.adat_docs;
create policy "membres modifient les données" on public.adat_docs
  for update to authenticated using (public.adat_key_ok(ws, k, 'write')) with check (public.adat_key_ok(ws, k, 'write'));

-- 3. Les fiches.
create table if not exists public.adat_records (
  ws text not null references public.adat_workspaces(id) on delete cascade,
  k text not null,                       -- rubrique : c, deals, tasks, docs, desk, gm.projets…
  id text not null,                      -- identifiant de la fiche (data->>'id')
  data jsonb not null,
  pos double precision not null default 0,   -- ordre d'affichage
  acl text[],                            -- null : toute l'équipe ; sinon membres autorisés (+ créateur et admins)
  deleted boolean not null default false,    -- suppression (gardée pour la synchro et l'historique)
  created_by text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default clock_timestamp(),
  updated_by text,
  primary key (ws, k, id)
);
create index if not exists adat_records_ws_updated on public.adat_records (ws, updated_at);
create unique index if not exists adat_records_num_unique on public.adat_records (ws, (data ->> 'num'))
  where k = 'docs' and coalesce(data ->> 'iss', '') <> '' and coalesce(data ->> 'num', '') <> '';

-- Fiche visible par le membre ?
create or replace function public.adat_rec_visible_m(w text, mem text, dbrole text, k text, acl text[], created_by text) returns boolean
language sql stable security definer set search_path = '' as $$
  select dbrole is not null and public.adat_key_ok_m(w, mem, dbrole, k, 'read')
     and (acl is null or dbrole = 'admin' or created_by = mem or mem = any(acl))
$$;
create or replace function public.adat_rec_visible(w text, k text, acl text[], created_by text) returns boolean
language sql stable security definer set search_path = '' as $$
  select public.adat_is_member(w) and public.adat_rec_visible_m(w, public.adat_me(w), public.adat_role(w), k, acl, created_by)
$$;
revoke all on function public.adat_rec_visible_m(text,text,text,text,text[],text), public.adat_rec_visible(text,text,text[],text) from public;
grant execute on function public.adat_rec_visible(text,text,text[],text) to authenticated;
grant execute on function public.adat_rec_visible_m(text,text,text,text,text[],text) to service_role;

alter table public.adat_records enable row level security;
drop policy if exists "fiches lecture" on public.adat_records;
create policy "fiches lecture" on public.adat_records for select to authenticated
  using (public.adat_rec_visible(ws, k, acl, created_by));
drop policy if exists "fiches ajout" on public.adat_records;
create policy "fiches ajout" on public.adat_records for insert to authenticated
  with check (public.adat_key_ok(ws, k, 'write') and public.adat_rec_visible(ws, k, acl, coalesce(created_by, public.adat_me(ws))));
drop policy if exists "fiches modification" on public.adat_records;
create policy "fiches modification" on public.adat_records for update to authenticated
  using (public.adat_rec_visible(ws, k, acl, created_by) and public.adat_key_ok(ws, k, 'write'))
  with check (public.adat_rec_visible(ws, k, acl, created_by) and public.adat_key_ok(ws, k, 'write'));
-- Pas de suppression physique depuis l'appli : on passe deleted à true (contrôlé ci-dessous).
revoke all on public.adat_records from anon, authenticated;
grant select, insert, update on public.adat_records to authenticated;
grant select, insert, update on public.adat_records to service_role;

-- Montants d'une facture (HT et TTC) calculés comme dans l'appli.
create or replace function public.adat_doc_total(d jsonb, ttc boolean default false) returns numeric
language sql immutable set search_path = '' as $$
  select coalesce(round(sum(
    coalesce((l ->> 'q')::numeric, 0) * coalesce((l ->> 'p')::numeric, 0)
    * case when ttc then 1 + coalesce((l ->> 'r')::numeric, 20) / 100 else 1 end), 2), 0)
  from jsonb_array_elements(case when jsonb_typeof(d -> 'lines') = 'array' then d -> 'lines' else '[]'::jsonb end) l
$$;

-- 4. Registre des factures émises : ajout seul, chaîné.
create table if not exists public.adat_invoice_ledger (
  seq bigint generated always as identity primary key,
  ws text not null references public.adat_workspaces(id),
  doc_id text not null,
  num text not null,
  type text not null,
  issued_at timestamptz not null,
  total_ht numeric not null,
  data jsonb not null,                 -- la facture telle qu'émise
  prev_hash text,
  hash text not null,
  recorded_at timestamptz not null default now(),
  recorded_by text,
  unique (ws, num)
);
alter table public.adat_invoice_ledger enable row level security;
drop policy if exists "registre lecture" on public.adat_invoice_ledger;
create policy "registre lecture" on public.adat_invoice_ledger for select to authenticated
  using (public.adat_key_ok(ws, 'docs', 'read'));
revoke all on public.adat_invoice_ledger from anon, authenticated, service_role;
grant select on public.adat_invoice_ledger to authenticated, service_role;

create or replace function public.adat_ledger_lock() returns trigger
language plpgsql set search_path = '' as $$
begin raise exception 'Registre des factures : ajout seul, aucune modification ni suppression.'; end $$;
drop trigger if exists adat_ledger_lock on public.adat_invoice_ledger;
create trigger adat_ledger_lock before update or delete on public.adat_invoice_ledger
  for each row execute function public.adat_ledger_lock();
drop trigger if exists adat_ledger_lock_trunc on public.adat_invoice_ledger;
create trigger adat_ledger_lock_trunc before truncate on public.adat_invoice_ledger
  for each statement execute function public.adat_ledger_lock();

-- 5. Règles de la fiche, avant écriture : horodatage, auteur, droits de suppression, factures verrouillées.
create or replace function public.adat_rec_before() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  em text := lower(auth.jwt() ->> 'email');
  me text := case when em is null then null else public.adat_me(new.ws) end;
  locked constant text[] := array['id','type','num','iss','date','due','cid','lines','snap','cat','ref','refNum','livr','abo','hash'];
  k text;
begin
  new.id := coalesce(new.data ->> 'id', new.id);
  new.updated_at := clock_timestamp();
  new.updated_by := coalesce(em, new.updated_by);
  new.acl := case when jsonb_typeof(new.data -> 'acl') = 'array' and jsonb_array_length(new.data -> 'acl') > 0
                  then array(select jsonb_array_elements_text(new.data -> 'acl')) when jsonb_typeof(new.data -> 'acl') = 'array' then array[]::text[] end;
  if tg_op = 'INSERT' then
    new.created_by := coalesce(new.created_by, me);
    new.created_at := now();
  else
    new.created_by := old.created_by;
    new.created_at := old.created_at;
    -- Supprimer demande le droit « supprimer » pour les rubriques de gestion.
    if new.deleted and not old.deleted and em is not null
       and public.adat_key_perm(new.k, 'write') = 'write' and not public.adat_can(new.ws, 'delete') then
      raise exception 'Votre rôle ne permet pas de supprimer.' using errcode = '42501';
    end if;
  end if;
  if new.k = 'docs' then
    if tg_op = 'UPDATE' and coalesce(old.data ->> 'iss', '') <> '' then
      if new.deleted then raise exception 'Facture % émise : elle ne peut pas être supprimée (faites un avoir).', old.data ->> 'num' using errcode = '42501'; end if;
      foreach k in array locked loop
        if (old.data -> k) is distinct from (new.data -> k) then
          raise exception 'Facture % émise : « % » ne peut plus être modifié (faites un avoir).', old.data ->> 'num', k using errcode = '42501';
        end if;
      end loop;
    elsif coalesce(new.data ->> 'iss', '') <> '' and not new.deleted then
      -- Émission : droit « émettre des factures » et numéro obligatoire.
      if em is not null and not public.adat_can(new.ws, 'invoice') then
        raise exception 'Votre rôle ne permet pas d''émettre des factures.' using errcode = '42501';
      end if;
      if coalesce(new.data ->> 'num', '') = '' then raise exception 'Une facture émise doit avoir un numéro.'; end if;
    end if;
  end if;
  return new;
end $$;
drop trigger if exists adat_rec_before on public.adat_records;
create trigger adat_rec_before before insert or update on public.adat_records
  for each row execute function public.adat_rec_before();

create or replace function public.adat_rec_nodelete() returns trigger
language plpgsql set search_path = '' as $$
begin
  if old.k = 'docs' and coalesce(old.data ->> 'iss', '') <> '' and pg_trigger_depth() = 1 then
    raise exception 'Facture % émise : suppression interdite.', old.data ->> 'num';
  end if;
  return old;
end $$;
drop trigger if exists adat_rec_nodelete on public.adat_records;
create trigger adat_rec_nodelete before delete on public.adat_records
  for each row execute function public.adat_rec_nodelete();

-- 6. Après écriture : registre des factures et historique de 30 jours.
create table if not exists public.adat_records_history (
  hid bigint generated always as identity primary key,
  ws text not null references public.adat_workspaces(id) on delete cascade,
  k text not null,
  id text not null,
  data jsonb not null,
  deleted boolean not null default false,
  saved_at timestamptz not null,
  saved_by text,
  replaced_at timestamptz not null default now(),
  replaced_by text
);
create index if not exists adat_rhist_ws on public.adat_records_history (ws, replaced_at desc);
create index if not exists adat_rhist_rec on public.adat_records_history (ws, k, id, replaced_at desc);
alter table public.adat_records_history enable row level security;
drop policy if exists "admins lisent l'historique des fiches" on public.adat_records_history;
create policy "admins lisent l'historique des fiches" on public.adat_records_history
  for select to authenticated using (public.adat_is_admin(ws));
revoke all on public.adat_records_history from anon, authenticated;
grant select on public.adat_records_history to authenticated;

create or replace function public.adat_rec_after() returns trigger
language plpgsql security definer set search_path = '' as $$
declare prev text; h text; d jsonb;
begin
  -- Registre : première émission d'une facture ou d'un avoir.
  if new.k = 'docs' and coalesce(new.data ->> 'iss', '') <> '' and not new.deleted
     and (tg_op = 'INSERT' or coalesce(old.data ->> 'iss', '') = '')
     and coalesce(new.data ->> 'type', 'facture') <> 'devis'
     and not exists (select 1 from public.adat_invoice_ledger l where l.ws = new.ws and l.num = new.data ->> 'num') then
    perform pg_advisory_xact_lock(hashtext('adat-ledger-' || new.ws));
    select l.hash into prev from public.adat_invoice_ledger l where l.ws = new.ws order by l.seq desc limit 1;
    d := new.data;
    h := encode(sha256(convert_to(coalesce(prev, '') || d::text, 'UTF8')), 'hex');
    insert into public.adat_invoice_ledger (ws, doc_id, num, type, issued_at, total_ht, data, prev_hash, hash, recorded_by)
    values (new.ws, new.id, new.data ->> 'num', coalesce(new.data ->> 'type', 'facture'),
            coalesce((new.data ->> 'iss')::timestamptz, now()), public.adat_doc_total(new.data), d, prev, h, new.updated_by);
  end if;
  -- Historique (une version par fiche et par tranche de 5 minutes).
  if tg_op = 'UPDATE' and (old.data is distinct from new.data or old.deleted <> new.deleted) and not exists (
    select 1 from public.adat_records_history x
    where x.ws = old.ws and x.k = old.k and x.id = old.id and x.replaced_at > now() - interval '5 minutes'
  ) then
    insert into public.adat_records_history (ws, k, id, data, deleted, saved_at, saved_by, replaced_by)
    values (old.ws, old.k, old.id, old.data, old.deleted, old.updated_at, old.updated_by, new.updated_by);
  end if;
  return null;
end $$;
drop trigger if exists adat_rec_after on public.adat_records;
create trigger adat_rec_after after insert or update on public.adat_records
  for each row execute function public.adat_rec_after();

-- Ménage quotidien de l'historique (appelé par la tâche planifiée de 007, ou à la main).
create or replace function public.adat_history_cleanup() returns void
language sql security definer set search_path = '' as $$
  delete from public.adat_records_history where replaced_at < now() - interval '30 days';
  delete from public.adat_docs_history where replaced_at < now() - interval '30 days';
$$;
revoke all on function public.adat_history_cleanup() from public;

-- Restaurer une version de fiche (admin). Une facture émise reste verrouillée.
create or replace function public.adat_restore_record(p_hid bigint) returns void
language plpgsql security definer set search_path = '' as $$
declare h public.adat_records_history;
begin
  select * into h from public.adat_records_history where hid = p_hid;
  if h.hid is null or not public.adat_is_admin(h.ws) then raise exception 'Restauration refusée'; end if;
  delete from public.adat_records_history where ws = h.ws and k = h.k and id = h.id and replaced_at > now() - interval '5 minutes';
  update public.adat_records set data = h.data, deleted = h.deleted where ws = h.ws and k = h.k and id = h.id;
end $$;
revoke all on function public.adat_restore_record(bigint) from public;
grant execute on function public.adat_restore_record(bigint) to authenticated;

-- 7. Les anciennes versions de l'appli ne peuvent plus réécrire une rubrique passée en fiches.
create or replace function public.adat_docs_guard() returns trigger
language plpgsql security definer set search_path = '' as $$
declare rk text[]; sub text;
begin
  select w.rec_keys into rk from public.adat_workspaces w where w.id = new.ws;
  if new.k = any(coalesce(rk, '{}')) then
    raise exception 'La rubrique « % » est désormais enregistrée fiche par fiche : rechargez la page pour mettre ADAT à jour.', new.k using errcode = '42501';
  end if;
  if new.k = 'gm' and jsonb_typeof(new.data) = 'object' then
    foreach sub in array coalesce(rk, '{}') loop
      if sub like 'gm.%' then new.data := new.data - substr(sub, 4); end if;
    end loop;
  end if;
  return new;
end $$;
drop trigger if exists adat_docs_guard on public.adat_docs;
create trigger adat_docs_guard before insert or update on public.adat_docs
  for each row execute function public.adat_docs_guard();

-- 8. Migration d'un espace : chaque liste de fiches (tableau d'objets avec un id unique) devient des lignes.
-- Sans perte : la rubrique d'origine est copiée dans adat_docs_avant_005, puis retirée d'adat_docs
-- seulement si toutes ses fiches sont bien en base. Peut être relancée (les nouvelles rubriques sont prises).
create or replace function public.adat_migrate(w text) returns table (rubrique text, fiches integer)
language plpgsql security definer set search_path = '' as $$
declare r record; sub text; arr jsonb; n integer; rk text[]; target text;
begin
  if auth.jwt() ->> 'email' is not null and not public.adat_is_admin(w) then raise exception 'Réservé à l''admin'; end if;
  perform pg_advisory_xact_lock(hashtext('adat-migrate-' || w));
  insert into public.adat_docs_avant_005 select d.*, now() from public.adat_docs d where d.ws = w
    and not exists (select 1 from public.adat_docs_avant_005 b where b.ws = d.ws and b.k = d.k and b.updated_at = d.updated_at);
  select coalesce(x.rec_keys, '{}') into rk from public.adat_workspaces x where x.id = w;
  for r in
    select d.k as key, null::text as subkey, d.data as v from public.adat_docs d where d.ws = w and d.k <> '_chat' and jsonb_typeof(d.data) = 'array'
    union all
    select 'gm.' || e.key, e.key, e.value from public.adat_docs d, jsonb_each(d.data) e
      where d.ws = w and d.k = 'gm' and jsonb_typeof(d.data) = 'object' and jsonb_typeof(e.value) = 'array'
  loop
    target := r.key; arr := r.v;
    -- Une liste de fiches : chaque élément est un objet avec un id, tous différents.
    if exists (select 1 from jsonb_array_elements(arr) x where jsonb_typeof(x) <> 'object' or coalesce(x ->> 'id', '') = '') then continue; end if;
    if (select count(distinct x ->> 'id') from jsonb_array_elements(arr) x) <> jsonb_array_length(arr) then
      raise notice 'Rubrique % gardée telle quelle : identifiants en double.', target; continue;
    end if;
    insert into public.adat_records (ws, k, id, data, pos, created_by, updated_by)
    select w, target, x.value ->> 'id', x.value, x.ord,
           coalesce(x.value ->> 'owner', x.value ->> 'o'), 'migration'
    from jsonb_array_elements(arr) with ordinality x(value, ord)
    on conflict (ws, k, id) do nothing;
    get diagnostics n = row_count;
    if (select count(*) from public.adat_records x where x.ws = w and x.k = target
          and exists (select 1 from jsonb_array_elements(arr) a where a ->> 'id' = x.id)) <> jsonb_array_length(arr) then
      raise exception 'Migration de % incomplète : rien n''est modifié.', target;
    end if;
    if not target = any(rk) then rk := rk || target; end if;
    rubrique := target; fiches := jsonb_array_length(arr); return next;
  end loop;
  update public.adat_workspaces set rec_keys = rk where id = w;
  -- Retrait des listes migrées d'adat_docs (le garde-fou s'applique ensuite).
  alter table public.adat_docs disable trigger adat_docs_guard;
  delete from public.adat_docs d where d.ws = w and d.k = any(rk);
  update public.adat_docs d set data = (
    select coalesce(jsonb_object_agg(e.key, e.value), '{}'::jsonb) from jsonb_each(d.data) e where not ('gm.' || e.key) = any(rk))
  where d.ws = w and d.k = 'gm' and jsonb_typeof(d.data) = 'object';
  alter table public.adat_docs enable trigger adat_docs_guard;
end $$;
revoke all on function public.adat_migrate(text) from public;
grant execute on function public.adat_migrate(text) to authenticated;

-- 9. Temps réel sur les fiches.
do $$ begin
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'adat_records') then
    alter publication supabase_realtime add table public.adat_records;
  end if;
end $$;

-- 10. Migration de l'espace YOLOAD.
select * from public.adat_migrate('yoload');
