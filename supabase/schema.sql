-- ADAT : schéma du cloud (Supabase). À exécuter une fois dans SQL Editor.
-- Un espace (workspace) = une instance ADAT d'un client. Les membres se connectent
-- avec leur compte Supabase Auth (e-mail + mot de passe) ; l'accès est réservé
-- aux e-mails inscrits dans adat_members (Row Level Security).

create table if not exists public.adat_workspaces (
  id text primary key,
  name text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.adat_members (
  ws text not null references public.adat_workspaces(id) on delete cascade,
  email text not null check (email = lower(email)),
  member text not null,              -- identifiant du membre dans l'équipe ADAT (cam, hug, ine, mal…)
  role text not null default 'membre' check (role in ('admin','membre')),
  created_at timestamptz not null default now(),
  primary key (ws, email),
  unique (ws, member)
);

-- Les données : une ligne par rubrique de l'état ADAT (contacts, affaires, tâches, chat…).
create table if not exists public.adat_docs (
  ws text not null references public.adat_workspaces(id) on delete cascade,
  k text not null,
  data jsonb not null,
  updated_at timestamptz not null default clock_timestamp(),
  updated_by text,
  primary key (ws, k)
);
create index if not exists adat_docs_ws_updated on public.adat_docs (ws, updated_at);

-- Horodatage côté serveur (évite les écarts d'horloge entre appareils).
create or replace function public.adat_touch() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := clock_timestamp();
  new.updated_by := coalesce(auth.jwt() ->> 'email', new.updated_by);
  return new;
end $$;
drop trigger if exists adat_docs_touch on public.adat_docs;
create trigger adat_docs_touch before insert or update on public.adat_docs
  for each row execute function public.adat_touch();

-- L'utilisateur connecté est-il membre de l'espace ?
create or replace function public.adat_is_member(w text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.adat_members m
    where m.ws = w and m.email = lower(coalesce(auth.jwt() ->> 'email', ''))
  )
$$;
revoke all on function public.adat_is_member(text) from public;
grant execute on function public.adat_is_member(text) to authenticated;

alter table public.adat_workspaces enable row level security;
alter table public.adat_members enable row level security;
alter table public.adat_docs enable row level security;

drop policy if exists "membres lisent leur espace" on public.adat_workspaces;
create policy "membres lisent leur espace" on public.adat_workspaces
  for select to authenticated using (public.adat_is_member(id));

drop policy if exists "membres voient l'équipe" on public.adat_members;
create policy "membres voient l'équipe" on public.adat_members
  for select to authenticated using (public.adat_is_member(ws));

drop policy if exists "membres lisent les données" on public.adat_docs;
create policy "membres lisent les données" on public.adat_docs
  for select to authenticated using (public.adat_is_member(ws));
drop policy if exists "membres ajoutent des données" on public.adat_docs;
create policy "membres ajoutent des données" on public.adat_docs
  for insert to authenticated with check (public.adat_is_member(ws));
drop policy if exists "membres modifient les données" on public.adat_docs;
create policy "membres modifient les données" on public.adat_docs
  for update to authenticated using (public.adat_is_member(ws)) with check (public.adat_is_member(ws));

-- Aucun accès anonyme ; les comptes connectés passent par les règles ci-dessus.
revoke all on public.adat_workspaces, public.adat_members, public.adat_docs from anon;
grant select on public.adat_workspaces, public.adat_members to authenticated;
grant select, insert, update on public.adat_docs to authenticated;

-- Espace de test : le CRM YOLOAD. Les membres sont ajoutés avec leur e-mail
-- (le compte se crée dans Authentication > Users > Add user, « Auto Confirm User »).
insert into public.adat_workspaces (id, name) values ('yoload', 'YOLOAD')
  on conflict (id) do nothing;
-- insert into public.adat_members (ws, email, member, role) values
--   ('yoload', 'adlene@exemple.fr', 'ine', 'admin'),
--   ('yoload', 'youssouph@exemple.fr', 'cam', 'membre'),
--   ('yoload', 'loic@exemple.fr', 'hug', 'membre'),
--   ('yoload', 'ewan@exemple.fr', 'mal', 'membre');
