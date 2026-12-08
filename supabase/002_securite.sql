-- ADAT : renforcement (8 déc. 2026). À exécuter après schema.sql.
-- Rôles appliqués par la base, historique des versions, gestion de l'équipe sans SQL,
-- fichiers dans Supabase Storage, temps réel et ping de maintien en éveil.

-- 1. Rôles : admin (gère l'équipe, restaure), membre (lit et écrit), lecture (lit seulement).
alter table public.adat_members drop constraint if exists adat_members_role_check;
alter table public.adat_members add constraint adat_members_role_check check (role in ('admin','membre','lecture'));

create or replace function public.adat_role(w text) returns text
language sql stable security definer set search_path = '' as $$
  select m.role from public.adat_members m
  where m.ws = w and m.email = lower(coalesce(auth.jwt() ->> 'email', ''))
$$;
create or replace function public.adat_can_write(w text) returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce(public.adat_role(w) in ('admin','membre'), false)
$$;
create or replace function public.adat_is_admin(w text) returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce(public.adat_role(w) = 'admin', false)
$$;
revoke all on function public.adat_role(text), public.adat_can_write(text), public.adat_is_admin(text) from public;
grant execute on function public.adat_role(text), public.adat_can_write(text), public.adat_is_admin(text) to authenticated;

drop policy if exists "membres ajoutent des données" on public.adat_docs;
create policy "membres ajoutent des données" on public.adat_docs
  for insert to authenticated with check (public.adat_can_write(ws));
drop policy if exists "membres modifient les données" on public.adat_docs;
create policy "membres modifient les données" on public.adat_docs
  for update to authenticated using (public.adat_can_write(ws)) with check (public.adat_can_write(ws));

-- 2. Historique : l'état précédent d'une rubrique est gardé 30 jours (une version par tranche de 5 min).
create table if not exists public.adat_docs_history (
  id bigint generated always as identity primary key,
  ws text not null references public.adat_workspaces(id) on delete cascade,
  k text not null,
  data jsonb not null,
  saved_at timestamptz not null,       -- date de la version gardée
  saved_by text,
  replaced_at timestamptz not null default now(),
  replaced_by text
);
create index if not exists adat_hist_ws_k on public.adat_docs_history (ws, k, saved_at desc);
alter table public.adat_docs_history enable row level security;
drop policy if exists "admins lisent l'historique" on public.adat_docs_history;
create policy "admins lisent l'historique" on public.adat_docs_history
  for select to authenticated using (public.adat_is_admin(ws));
revoke all on public.adat_docs_history from anon, authenticated;
grant select on public.adat_docs_history to authenticated;

create or replace function public.adat_keep_history() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if old.data is distinct from new.data and not exists (
    select 1 from public.adat_docs_history h
    where h.ws = old.ws and h.k = old.k and h.replaced_at > now() - interval '5 minutes'
  ) then
    insert into public.adat_docs_history (ws, k, data, saved_at, saved_by, replaced_by)
    values (old.ws, old.k, old.data, old.updated_at, old.updated_by, auth.jwt() ->> 'email');
    delete from public.adat_docs_history h
    where h.ws = old.ws and h.k = old.k and h.replaced_at < now() - interval '30 days';
  end if;
  return new;
end $$;
drop trigger if exists adat_docs_history on public.adat_docs;
create trigger adat_docs_history after update on public.adat_docs
  for each row execute function public.adat_keep_history();

-- Restaurer une version (admin) : l'état actuel part lui-même dans l'historique.
create or replace function public.adat_restore(hist_id bigint) returns void
language plpgsql security definer set search_path = '' as $$
declare h public.adat_docs_history;
begin
  select * into h from public.adat_docs_history where id = hist_id;
  if h.id is null or not public.adat_is_admin(h.ws) then raise exception 'Restauration refusée'; end if;
  delete from public.adat_docs_history where ws = h.ws and k = h.k and replaced_at > now() - interval '5 minutes';
  update public.adat_docs set data = h.data where ws = h.ws and k = h.k;
end $$;
revoke all on function public.adat_restore(bigint) from public;
grant execute on function public.adat_restore(bigint) to authenticated;

-- 3. Gestion de l'équipe par l'admin, depuis l'appli.
create or replace function public.adat_set_member(w text, p_email text, p_member text, p_role text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.adat_is_admin(w) then raise exception 'Réservé à l''admin'; end if;
  if p_role not in ('admin','membre','lecture') then raise exception 'Rôle inconnu'; end if;
  if lower(p_email) = lower(auth.jwt() ->> 'email') and p_role <> 'admin' then raise exception 'Vous ne pouvez pas retirer votre propre rôle admin'; end if;
  delete from public.adat_members where ws = w and member = p_member and email <> lower(trim(p_email));
  insert into public.adat_members (ws, email, member, role) values (w, lower(trim(p_email)), p_member, p_role)
  on conflict (ws, email) do update set member = excluded.member, role = excluded.role;
end $$;
create or replace function public.adat_remove_member(w text, p_email text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.adat_is_admin(w) then raise exception 'Réservé à l''admin'; end if;
  if lower(p_email) = lower(auth.jwt() ->> 'email') then raise exception 'Vous ne pouvez pas vous retirer vous-même'; end if;
  delete from public.adat_members where ws = w and email = lower(p_email);
end $$;
revoke all on function public.adat_set_member(text,text,text,text), public.adat_remove_member(text,text) from public;
grant execute on function public.adat_set_member(text,text,text,text), public.adat_remove_member(text,text) to authenticated;

-- 4. Fichiers du bureau : bucket privé, un dossier par espace (adat-files/<espace>/<fichier>).
insert into storage.buckets (id, name, public, file_size_limit)
values ('adat-files', 'adat-files', false, 52428800)
on conflict (id) do update set public = false, file_size_limit = 52428800;

drop policy if exists "adat fichiers lecture" on storage.objects;
create policy "adat fichiers lecture" on storage.objects for select to authenticated
  using (bucket_id = 'adat-files' and public.adat_is_member((storage.foldername(name))[1]));
drop policy if exists "adat fichiers ajout" on storage.objects;
create policy "adat fichiers ajout" on storage.objects for insert to authenticated
  with check (bucket_id = 'adat-files' and public.adat_can_write((storage.foldername(name))[1]));
drop policy if exists "adat fichiers remplacement" on storage.objects;
create policy "adat fichiers remplacement" on storage.objects for update to authenticated
  using (bucket_id = 'adat-files' and public.adat_can_write((storage.foldername(name))[1]));
drop policy if exists "adat fichiers suppression" on storage.objects;
create policy "adat fichiers suppression" on storage.objects for delete to authenticated
  using (bucket_id = 'adat-files' and public.adat_can_write((storage.foldername(name))[1]));

-- 5. Temps réel sur les données (les règles RLS s'appliquent aussi aux abonnements).
do $$ begin
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'adat_docs') then
    alter publication supabase_realtime add table public.adat_docs;
  end if;
end $$;

-- 6. Ping public sans donnée, appelé deux fois par semaine pour éviter la mise en pause du projet gratuit.
create or replace function public.adat_ping() returns integer
language sql stable set search_path = '' as $$ select 1 $$;
grant execute on function public.adat_ping() to anon, authenticated;
