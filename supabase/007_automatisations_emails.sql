-- ADAT : automatisations exécutées par le serveur et vrais e-mails (9 déc. 2026).
-- À exécuter après 006. Gratuit : pg_cron et pg_net sont inclus dans Supabase, Resend offre 3 000 e-mails
-- par mois (100 par jour). Sans clé Resend, les e-mails attendent dans la file et rien d'autre ne change.
--
--  1. Les automatisations « Quand… alors… » (Réglages › Automatisations) tournent dans la base :
--     elles se déclenchent même si personne n'a ADAT ouvert (Claude via MCP, formulaire, autre appareil).
--  2. Chaque matin à 7 h (Paris) : relances. Tâches et jalons du jour ou en retard envoyés par e-mail
--     à chaque membre, tâche « Relancer » pour chaque facture échue et chaque devis sans réponse depuis 7 jours.
--  3. E-mails : nouvelle tâche ou nouveau jalon confié à quelqu'un, résumé du matin, et e-mails aux clients
--     envoyés depuis Messages clients. Tout passe par la file adat_mail_queue et la fonction Edge adat-mail.

create extension if not exists pg_cron;
create extension if not exists pg_net with schema extensions;

alter table public.adat_workspaces add column if not exists server_auto boolean not null default true;
alter table public.adat_workspaces add column if not exists app_url text;
alter table public.adat_workspaces add column if not exists mail jsonb not null default '{"taches":true,"matin":true,"relances":true,"clients":true}';
update public.adat_workspaces set app_url = 'https://adat-black.vercel.app/demos/yoload/' where id = 'yoload' and app_url is null;

-- Réglages des e-mails (admin).
create or replace function public.adat_set_mail(w text, cfg jsonb) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.adat_is_admin(w) then raise exception 'Réservé à l''admin'; end if;
  update public.adat_workspaces set mail = (
    select jsonb_object_agg(k, coalesce((cfg ->> k)::boolean, (mail ->> k)::boolean, true))
    from unnest(array['taches','matin','relances','clients']) k)
  where id = w;
end $$;
revoke all on function public.adat_set_mail(text, jsonb) from public;
grant execute on function public.adat_set_mail(text, jsonb) to authenticated;

-- 1. File des e-mails.
create table if not exists public.adat_mail_queue (
  id bigint generated always as identity primary key,
  ws text not null references public.adat_workspaces(id) on delete cascade,
  kind text not null,                  -- tache, jalon, matin, client
  to_email text not null check (to_email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  subject text not null,
  body text not null,                  -- texte brut ; la fonction Edge le met en forme
  reply_to text,
  ref jsonb,                           -- pour un e-mail client : {k, id, mid} du message dans Messages clients
  created_by text,
  created_at timestamptz not null default now(),
  tries integer not null default 0,
  sent_at timestamptz,
  provider_id text,
  error text
);
create index if not exists adat_mail_pending on public.adat_mail_queue (created_at) where sent_at is null;
alter table public.adat_mail_queue enable row level security;
drop policy if exists "admins voient les e-mails" on public.adat_mail_queue;
create policy "admins voient les e-mails" on public.adat_mail_queue for select to authenticated using (public.adat_is_admin(ws));
revoke all on public.adat_mail_queue from anon, authenticated;
grant select on public.adat_mail_queue to authenticated;
grant select, update on public.adat_mail_queue to service_role;

create or replace function public.adat_mail_on(w text, what text) returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce((select (x.mail ->> what)::boolean from public.adat_workspaces x where x.id = w), false)
$$;
create or replace function public.adat_member_email(w text, mem text) returns text
language sql stable security definer set search_path = '' as $$
  select m.email from public.adat_members m where m.ws = w and m.member = mem limit 1
$$;
create or replace function public.adat_enqueue(w text, kind text, to_email text, subject text, body text, ref jsonb default null, by_member text default null) returns bigint
language plpgsql security definer set search_path = '' as $$
declare i bigint;
begin
  if to_email is null or to_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then return null; end if;
  insert into public.adat_mail_queue (ws, kind, to_email, subject, body, ref, created_by)
  values (w, kind, lower(trim(to_email)), left(subject, 200), left(body, 20000), ref, by_member) returning id into i;
  return i;
end $$;
revoke all on function public.adat_mail_on(text,text), public.adat_member_email(text,text), public.adat_enqueue(text,text,text,text,text,jsonb,text) from public;

-- E-mail à un client depuis Messages clients (droit « modifier »). Envoi réel par la fonction Edge.
create or replace function public.adat_send_mail(w text, p_to text, p_subject text, p_body text, p_ref jsonb) returns bigint
language plpgsql security definer set search_path = '' as $$
declare i bigint; n integer;
begin
  if not public.adat_key_ok(w, 'inbox', 'write') then raise exception 'Votre rôle ne permet pas d''envoyer des e-mails.'; end if;
  if not public.adat_mail_on(w, 'clients') then raise exception 'L''envoi d''e-mails aux clients est désactivé (Réglages › Cloud).'; end if;
  select count(*) into n from public.adat_mail_queue q where q.ws = w and q.created_at > now() - interval '24 hours';
  if n >= 95 then raise exception 'Limite de 95 e-mails par 24 h atteinte (offre gratuite) : réessayez demain ou utilisez « Ouvrir dans ma messagerie ».'; end if;
  i := public.adat_enqueue(w, 'client', p_to, coalesce(nullif(trim(p_subject), ''), 'Message'), p_body, p_ref, public.adat_me(w));
  if i is null then raise exception 'Adresse e-mail invalide.'; end if;
  update public.adat_mail_queue set reply_to = lower(auth.jwt() ->> 'email') where id = i;
  return i;
end $$;
revoke all on function public.adat_send_mail(text,text,text,text,jsonb) from public;
grant execute on function public.adat_send_mail(text,text,text,text,jsonb) to authenticated;

-- 2. Outils pour les automatisations.
create or replace function public.adat_list(w text, p_k text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare v jsonb;
begin
  if exists (select 1 from public.adat_workspaces x where x.id = w and p_k = any(x.rec_keys)) then
    select coalesce(jsonb_agg(r.data order by r.pos), '[]') into v from public.adat_records r where r.ws = w and r.k = p_k and not r.deleted;
  elsif p_k like 'gm.%' then
    select d.data -> substr(p_k, 4) into v from public.adat_docs d where d.ws = w and d.k = 'gm';
  else
    select d.data into v from public.adat_docs d where d.ws = w and d.k = p_k;
  end if;
  return coalesce(v, '[]');
end $$;
create or replace function public.adat_get(w text, p_k text, p_id text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select x from jsonb_array_elements(public.adat_list(w, p_k)) x where x ->> 'id' = p_id limit 1
$$;
-- Ajoute une fiche (en fin de liste), que la rubrique soit en fiches ou encore dans adat_docs.
create or replace function public.adat_add_item(w text, p_k text, item jsonb, by_text text default 'automatisation') returns void
language plpgsql security definer set search_path = '' as $$
begin
  if exists (select 1 from public.adat_workspaces x where x.id = w and p_k = any(x.rec_keys)) then
    insert into public.adat_records (ws, k, id, data, pos, created_by, updated_by)
    values (w, p_k, item ->> 'id', item, coalesce((select max(r.pos) from public.adat_records r where r.ws = w and r.k = p_k), 0) + 1,
            coalesce(item ->> 'o', item ->> 'owner', item ->> 'u'), by_text)
    on conflict (ws, k, id) do nothing;
  else
    insert into public.adat_docs (ws, k, data, updated_by) values (w, p_k, jsonb_build_array(item), by_text)
    on conflict (ws, k) do update set data = case when jsonb_typeof(public.adat_docs.data) = 'array' then public.adat_docs.data || jsonb_build_array(item) else public.adat_docs.data end;
  end if;
end $$;
create or replace function public.adat_patch_item(w text, p_k text, p_id text, patch jsonb) returns void
language plpgsql security definer set search_path = '' as $$
begin
  update public.adat_records r set data = r.data || patch, updated_by = 'automatisation' where r.ws = w and r.k = p_k and r.id = p_id;
end $$;
create or replace function public.adat_uid() returns text language sql volatile set search_path = '' as $$
  select substr(md5(random()::text || clock_timestamp()::text), 1, 8) $$;
create or replace function public.adat_eur(n numeric) returns text language sql immutable set search_path = '' as $$
  select replace(to_char(round(coalesce(n, 0)), 'FM999G999G999G990'), ',', ' ') || ' €' $$;
create or replace function public.adat_paris_day(d integer default 0) returns text language sql stable set search_path = '' as $$
  select to_char((now() at time zone 'Europe/Paris')::date + d, 'YYYY-MM-DD') $$;
-- Membre qui a fait la modification (connexion, Claude via MCP), sinon le premier admin.
create or replace function public.adat_actor(w text, by_text text) returns text
language sql stable security definer set search_path = '' as $$
  select coalesce(
    (select m.member from public.adat_members m where m.ws = w and m.email = lower(regexp_replace(coalesce(by_text, ''), '^claude:', ''))),
    (select m.member from public.adat_members m where m.ws = w and m.role = 'admin' order by m.created_at limit 1))
$$;
revoke all on function public.adat_list(text,text), public.adat_get(text,text,text), public.adat_add_item(text,text,jsonb,text),
  public.adat_patch_item(text,text,text,jsonb), public.adat_actor(text,text) from public;

-- 3. Moteur des règles « Quand… alors… » (même logique que l'appli, crm/js/22-automatisations.js).
create or replace function public.adat_fire(w text, trig text, ctx jsonb, actor text) returns integer
language plpgsql security definer set search_path = '' as $$
declare
  r jsonb; deal jsonb; cl jsonb; txt text; who text; n integer := 0; label text;
  labels constant jsonb := '{"deal-won":"Une affaire passe en Gagné","deal-stage":"Une affaire change d’étape","deal-new":"Une affaire est créée","quote-sent":"Un devis est envoyé","quote-accepted":"Un devis est accepté","quote-refused":"Un devis est refusé","invoice-issued":"Une facture est émise","invoice-paid":"Une facture est payée","contact-new":"Un contact est créé","resa-new":"Une réservation est créée"}';
begin
  if ctx ? 'deal' then deal := public.adat_get(w, 'deals', ctx ->> 'deal'); end if;
  if ctx ? 'cid' then cl := public.adat_get(w, 'c', ctx ->> 'cid'); end if;
  label := labels ->> trig;
  for r in select x from jsonb_array_elements(public.adat_list(w, 'rules')) x
           where (x ->> 'on')::boolean is true and x ->> 'trig' = trig loop
    -- Conditions « et si ».
    if coalesce(r ->> 'min', '') <> '' and coalesce((ctx ->> 'amount')::numeric, 0) < (r ->> 'min')::numeric then continue; end if;
    if coalesce(r ->> 'cst', '') <> '' and (deal is null or deal ->> 'st' is distinct from r ->> 'cst') then continue; end if;
    if coalesce(r ->> 'cown', '') <> '' and (deal is null or deal ->> 'o' is distinct from r ->> 'cown') then continue; end if;
    if coalesce(r ->> 'cpipe', '') <> '' and (deal is null or coalesce(deal ->> 'pipe', 'main') <> r ->> 'cpipe') then continue; end if;
    if coalesce(r ->> 'cville', '') <> '' and (cl is null or lower(coalesce(cl ->> 'ville', '')) <> lower(r ->> 'cville')) then continue; end if;
    txt := replace(replace(replace(coalesce(r ->> 'text', ''), '{client}', coalesce(cl ->> 'soc', '')), '{titre}', coalesce(ctx ->> 'title', '')),
                   '{montant}', case when ctx ? 'amount' then public.adat_eur((ctx ->> 'amount')::numeric) else '' end);
    if txt = '' then txt := label; end if;
    who := coalesce(nullif(r ->> 'who', ''), actor);
    case r ->> 'act'
      when 'task' then
        perform public.adat_add_item(w, 'tasks', jsonb_build_object('id', public.adat_uid(), 't', txt, 'due', public.adat_paris_day(coalesce((r ->> 'days')::integer, 0)), 'o', who, 'done', false, 'auto', r ->> 'id'));
      when 'notify' then
        perform public.adat_add_item(w, 'notifs', jsonb_build_object('id', public.adat_uid(), 'u', who, 't', txt, 's', coalesce(cl ->> 'soc', ''), 'at', to_char(now() at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'), 'read', false, 'open', ctx -> 'open'));
      when 'postit' then
        perform public.adat_add_item(w, 'desk', jsonb_build_object('id', public.adat_uid(), 'type', 'postit', 'name', 'Post-it', 'text', txt, 'color', 'jaune', 'x', null, 'y', null, 'parent', null, 'owner', who));
      when 'stage' then
        if deal is not null and coalesce(r ->> 'stage', '') <> '' then perform public.adat_patch_item(w, 'deals', deal ->> 'id', jsonb_build_object('st', r ->> 'stage')); end if;
      when 'assign' then
        if deal is not null and coalesce(r ->> 'who', '') <> '' then perform public.adat_patch_item(w, 'deals', deal ->> 'id', jsonb_build_object('o', r ->> 'who')); end if;
      when 'draft' then
        -- Le brouillon de message s'ouvre dans l'appli ; côté serveur on prévient le membre.
        perform public.adat_add_item(w, 'notifs', jsonb_build_object('id', public.adat_uid(), 'u', who, 't', 'Message à préparer : ' || txt, 's', coalesce(cl ->> 'soc', ''), 'at', to_char(now() at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'), 'read', false, 'open', jsonb_build_object('app', 'inbox')));
      else null;
    end case;
    perform public.adat_patch_item(w, 'rules', r ->> 'id', jsonb_build_object('n', coalesce((r ->> 'n')::integer, 0) + 1));
    n := n + 1;
  end loop;
  return n;
end $$;
revoke all on function public.adat_fire(text,text,jsonb,text) from public;

-- 4. Événements sur les fiches : règles et e-mails « nouvelle tâche / nouveau jalon ».
create or replace function public.adat_rec_events() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  w text := new.ws; actor text; st_old text; st_new text; typ text; amt numeric; m jsonb; app text;
  rules_ok boolean := pg_trigger_depth() = 1 and coalesce(new.updated_by, '') <> 'automatisation';  -- pas de boucle de règles
begin
  if new.deleted or coalesce(new.updated_by, '') = 'migration' then return null; end if;
  if not coalesce((select x.server_auto from public.adat_workspaces x where x.id = w), false) then return null; end if;
  actor := public.adat_actor(w, new.updated_by);
  select x.app_url into app from public.adat_workspaces x where x.id = w;
  st_new := new.data ->> 'st';
  st_old := case when tg_op = 'UPDATE' then old.data ->> 'st' end;

  if new.k = 'deals' and rules_ok then
    amt := coalesce((new.data ->> 'm')::numeric, 0);
    if tg_op = 'INSERT' then
      perform public.adat_fire(w, 'deal-new', jsonb_build_object('cid', new.data ->> 'cid', 'title', new.data ->> 't', 'amount', amt, 'deal', new.id, 'open', jsonb_build_object('app', 'deal', 'arg', new.id)), actor);
    elsif st_new is distinct from st_old then
      perform public.adat_fire(w, 'deal-stage', jsonb_build_object('cid', new.data ->> 'cid', 'title', new.data ->> 't', 'amount', amt, 'deal', new.id, 'open', jsonb_build_object('app', 'deal', 'arg', new.id)), actor);
      if st_new = 'gagne' then
        perform public.adat_fire(w, 'deal-won', jsonb_build_object('cid', new.data ->> 'cid', 'title', new.data ->> 't', 'amount', amt, 'deal', new.id, 'open', jsonb_build_object('app', 'deal', 'arg', new.id)), actor);
      end if;
    end if;

  elsif new.k = 'docs' and rules_ok then
    typ := coalesce(new.data ->> 'type', 'facture');
    if typ = 'devis' and st_new is distinct from st_old and st_new in ('envoye', 'accepte', 'refuse') then
      perform public.adat_fire(w, case st_new when 'envoye' then 'quote-sent' when 'accepte' then 'quote-accepted' else 'quote-refused' end,
        jsonb_build_object('cid', new.data ->> 'cid', 'title', 'Devis ' || coalesce(new.data ->> 'num', ''), 'amount', public.adat_doc_total(new.data), 'open', jsonb_build_object('app', 'quote', 'arg', new.id)), actor);
    elsif typ <> 'devis' then
      if coalesce(new.data ->> 'iss', '') <> '' and (tg_op = 'INSERT' or coalesce(old.data ->> 'iss', '') = '') then
        perform public.adat_fire(w, 'invoice-issued', jsonb_build_object('cid', new.data ->> 'cid', 'title', 'Facture ' || coalesce(new.data ->> 'num', ''), 'amount', public.adat_doc_total(new.data, true), 'open', jsonb_build_object('app', 'quote', 'arg', new.id)), actor);
      end if;
      if st_new = 'paye' and st_old is distinct from 'paye' then
        perform public.adat_fire(w, 'invoice-paid', jsonb_build_object('cid', new.data ->> 'cid', 'title', 'Facture ' || coalesce(new.data ->> 'num', ''), 'amount', public.adat_doc_total(new.data, true), 'open', jsonb_build_object('app', 'quote', 'arg', new.id)), actor);
      end if;
    end if;

  elsif new.k = 'c' and tg_op = 'INSERT' and rules_ok then
    perform public.adat_fire(w, 'contact-new', jsonb_build_object('cid', new.id, 'title', new.data ->> 'soc', 'open', jsonb_build_object('app', 'contact', 'arg', new.id)), actor);

  elsif new.k = 'resa' and tg_op = 'INSERT' and rules_ok then
    perform public.adat_fire(w, 'resa-new', jsonb_build_object('cid', new.data ->> 'cid', 'title', new.data ->> 'res', 'open', jsonb_build_object('app', 'resa')), actor);

  elsif new.k = 'tasks' and public.adat_mail_on(w, 'taches') then
    -- Nouvelle tâche confiée à quelqu'un d'autre (ou réattribuée).
    if coalesce(new.data ->> 'o', '') <> '' and new.data ->> 'o' is distinct from actor and coalesce(new.data ->> 'auto', '') <> 'relance' and not coalesce((new.data ->> 'done')::boolean, false)
       and (tg_op = 'INSERT' or old.data ->> 'o' is distinct from new.data ->> 'o') then
      perform public.adat_enqueue(w, 'tache', public.adat_member_email(w, new.data ->> 'o'),
        'Nouvelle tâche : ' || coalesce(new.data ->> 't', ''),
        'Une tâche vous a été confiée dans ADAT.' || chr(10) || chr(10) || '• ' || coalesce(new.data ->> 't', '') ||
        case when coalesce(new.data ->> 'due', '') <> '' then chr(10) || 'Échéance : ' || to_char((new.data ->> 'due')::date, 'DD/MM/YYYY') else '' end ||
        case when app is not null then chr(10) || chr(10) || 'Ouvrir ADAT : ' || app else '' end, null, actor);
    end if;

  elsif new.k = 'gm.projets' and public.adat_mail_on(w, 'taches') and tg_op = 'UPDATE' then
    -- Nouveau jalon confié à quelqu'un d'autre.
    for m in select x from jsonb_array_elements(coalesce(new.data -> 'ms', '[]')) x
             where coalesce(x ->> 'u', '') <> '' and x ->> 'u' is distinct from actor and not coalesce((x ->> 'done')::boolean, false)
               and not exists (select 1 from jsonb_array_elements(coalesce(old.data -> 'ms', '[]')) y where y ->> 't' = x ->> 't' and y ->> 'u' = x ->> 'u') loop
      perform public.adat_enqueue(w, 'jalon', public.adat_member_email(w, m ->> 'u'),
        'Nouveau jalon : ' || coalesce(m ->> 't', '') || ' (' || coalesce(new.data ->> 't', '') || ')',
        'Un jalon du projet « ' || coalesce(new.data ->> 't', '') || ' » vous a été confié.' || chr(10) || chr(10) || '• ' || coalesce(m ->> 't', '') ||
        case when coalesce(m ->> 'd', '') <> '' then chr(10) || 'Pour le : ' || to_char((m ->> 'd')::date, 'DD/MM/YYYY') else '' end ||
        case when app is not null then chr(10) || chr(10) || 'Ouvrir ADAT : ' || app else '' end, null, actor);
    end loop;
  end if;
  return null;
exception when others then
  -- Une automatisation en erreur ne doit jamais bloquer l'enregistrement de la fiche.
  raise warning 'ADAT automatisation (%): %', new.k, sqlerrm;
  return null;
end $$;
drop trigger if exists adat_rec_events on public.adat_records;
create trigger adat_rec_events after insert or update on public.adat_records
  for each row execute function public.adat_rec_events();

-- 5. Relances du matin.
create or replace function public.adat_morning(w text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  today text := public.adat_paris_day(0); tomorrow text := public.adat_paris_day(1);
  mem record; body text; n_mail integer := 0; n_task integer := 0; d jsonb; cl jsonb; who text; app text; lines text;
  tasks jsonb := public.adat_list(w, 'tasks');
begin
  select x.app_url into app from public.adat_workspaces x where x.id = w;
  -- a) Factures échues non payées et devis sans réponse depuis 7 jours : une tâche « Relancer » (une seule fois).
  if public.adat_mail_on(w, 'relances') then
    for d in select x from jsonb_array_elements(public.adat_list(w, 'docs')) x loop
      if not exists (select 1 from jsonb_array_elements(tasks) t where t ->> 'doc' = d ->> 'id') then
        cl := public.adat_get(w, 'c', d ->> 'cid');
        who := coalesce((select r.created_by from public.adat_records r where r.ws = w and r.k = 'docs' and r.id = d ->> 'id'), public.adat_actor(w, null));
        if coalesce(d ->> 'type', '') = 'facture' and coalesce(d ->> 'iss', '') <> '' and d ->> 'st' = 'attente' and coalesce(d ->> 'due', '9999') < today then
          perform public.adat_add_item(w, 'tasks', jsonb_build_object('id', public.adat_uid(), 't', 'Relancer ' || coalesce(cl ->> 'soc', 'le client') || ' : facture ' || coalesce(d ->> 'num', '') || ' échue le ' || to_char((d ->> 'due')::date, 'DD/MM'), 'due', today, 'o', who, 'done', false, 'doc', d ->> 'id', 'auto', 'relance'));
          n_task := n_task + 1;
        elsif coalesce(d ->> 'type', '') = 'devis' and d ->> 'st' = 'envoye' and coalesce(d ->> 'date', '9999') <= public.adat_paris_day(-7) then
          perform public.adat_add_item(w, 'tasks', jsonb_build_object('id', public.adat_uid(), 't', 'Relancer ' || coalesce(cl ->> 'soc', 'le client') || ' sur le devis ' || coalesce(d ->> 'num', ''), 'due', today, 'o', who, 'done', false, 'doc', d ->> 'id', 'auto', 'relance'));
          n_task := n_task + 1;
        end if;
      end if;
    end loop;
    tasks := public.adat_list(w, 'tasks');
  end if;
  -- b) Résumé du matin : tâches et jalons du jour, de demain ou en retard, pour chaque membre.
  if public.adat_mail_on(w, 'matin') then
    for mem in select m.member, m.email from public.adat_members m where m.ws = w loop
      select string_agg('• ' || (t ->> 't') || case when t ->> 'due' < today then ' (en retard, prévue le ' || to_char((t ->> 'due')::date, 'DD/MM') || ')'
                                                     when t ->> 'due' = tomorrow then ' (demain)' else '' end, chr(10) order by t ->> 'due')
        into lines from jsonb_array_elements(tasks) t
        where t ->> 'o' = mem.member and not coalesce((t ->> 'done')::boolean, false) and coalesce(t ->> 'due', '9999') <= tomorrow;
      body := case when lines is not null then 'Tâches :' || chr(10) || lines else '' end;
      select string_agg('• ' || (p ->> 't') || ' : ' || (ms ->> 't') || case when ms ->> 'd' < today then ' (en retard, prévu le ' || to_char((ms ->> 'd')::date, 'DD/MM') || ')'
                                                                         when ms ->> 'd' = tomorrow then ' (demain)' else ' (aujourd’hui)' end, chr(10))
        into lines from jsonb_array_elements(public.adat_list(w, 'gm.projets')) p, jsonb_array_elements(coalesce(p -> 'ms', '[]')) ms
        where ms ->> 'u' = mem.member and not coalesce((ms ->> 'done')::boolean, false) and coalesce(ms ->> 'd', '') <> '' and ms ->> 'd' <= tomorrow;
      if lines is not null then body := body || case when body <> '' then chr(10) || chr(10) else '' end || 'Jalons :' || chr(10) || lines; end if;
      if body <> '' then
        perform public.adat_enqueue(w, 'matin', mem.email, 'Votre journée dans ADAT · ' || to_char(today::date, 'DD/MM'),
          'Bonjour,' || chr(10) || chr(10) || 'Voici ce qui vous attend aujourd’hui et demain.' || chr(10) || chr(10) || body ||
          case when app is not null then chr(10) || chr(10) || 'Ouvrir ADAT : ' || app else '' end, null, null);
        n_mail := n_mail + 1;
      end if;
    end loop;
  end if;
  return jsonb_build_object('relances', n_task, 'emails', n_mail);
end $$;
revoke all on function public.adat_morning(text) from public;

create or replace function public.adat_morning_all() returns void
language plpgsql security definer set search_path = '' as $$
declare w text;
begin
  for w in select x.id from public.adat_workspaces x where x.server_auto loop
    -- Nouvelles listes de fiches apparues dans la journée (nouveau module, objet sur mesure) : passées en fiches.
    begin perform public.adat_migrate(w); exception when others then raise warning 'ADAT migration %: %', w, sqlerrm; end;
    begin perform public.adat_morning(w); exception when others then raise warning 'ADAT relances %: %', w, sqlerrm; end;
  end loop;
  perform public.adat_history_cleanup();
  delete from public.adat_mail_queue where (sent_at is not null and sent_at < now() - interval '30 days') or (sent_at is null and created_at < now() - interval '7 days');
end $$;
revoke all on function public.adat_morning_all() from public;

-- 6. Envoi : la fonction Edge adat-mail lit la file. Un secret aléatoire (coffre Supabase) prouve que l'appel vient de la base.
do $$ begin
  if not exists (select 1 from vault.decrypted_secrets where name = 'adat_cron') then
    perform vault.create_secret(replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', ''), 'adat_cron', 'Appel de la fonction adat-mail par pg_cron');
  end if;
end $$;
create or replace function public.adat_cron_check(s text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from vault.decrypted_secrets v where v.name = 'adat_cron' and v.decrypted_secret = s)
$$;
revoke all on function public.adat_cron_check(text) from public, anon, authenticated;
grant execute on function public.adat_cron_check(text) to service_role;

create or replace function public.adat_mail_kick() returns void
language plpgsql security definer set search_path = '' as $$
begin
  if exists (select 1 from public.adat_mail_queue q where q.sent_at is null and q.tries < 5) then
    perform net.http_post(
      url := 'https://ibxcmskqmmqgjvjtkzic.supabase.co/functions/v1/adat-mail',
      headers := jsonb_build_object('Content-Type', 'application/json', 'x-adat-cron', (select v.decrypted_secret from vault.decrypted_secrets v where v.name = 'adat_cron')),
      body := '{}'::jsonb);
  end if;
end $$;
revoke all on function public.adat_mail_kick() from public;

-- 7. Tâches planifiées (heure UTC : 6 h = 7 h à Paris en hiver, 8 h en été).
select cron.schedule('adat-relances-matin', '0 6 * * *', 'select public.adat_morning_all()');
select cron.schedule('adat-envoi-emails', '*/5 * * * *', 'select public.adat_mail_kick()');

select 'ok' as resultat;
