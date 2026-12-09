-- ADAT : double authentification imposée par la base et coffre des clés d'API (8 déc. 2026).

-- 1. Un compte qui a activé la double authentification n'accède aux données qu'après le code (aal2).
create or replace function public.adat_mfa_ok() returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce(auth.jwt() ->> 'aal', 'aal1') = 'aal2'
      or not exists (select 1 from auth.mfa_factors f where f.user_id = auth.uid() and f.status = 'verified')
$$;
revoke all on function public.adat_mfa_ok() from public;
grant execute on function public.adat_mfa_ok() to authenticated;

create or replace function public.adat_is_member(w text) returns boolean
language sql stable security definer set search_path = '' as $$
  select public.adat_mfa_ok() and exists (
    select 1 from public.adat_members m
    where m.ws = w and m.email = lower(coalesce(auth.jwt() ->> 'email', ''))
  )
$$;
create or replace function public.adat_role(w text) returns text
language sql stable security definer set search_path = '' as $$
  select m.role from public.adat_members m
  where public.adat_mfa_ok() and m.ws = w and m.email = lower(coalesce(auth.jwt() ->> 'email', ''))
$$;

-- 2. Coffre : URL et clé d'API par application. Aucune lecture possible depuis le navigateur.
create table if not exists public.adat_secrets (
  ws text not null references public.adat_workspaces(id) on delete cascade,
  name text not null,
  url text not null check (url ~ '^https://'),
  key text not null,
  updated_at timestamptz not null default now(),
  updated_by text,
  primary key (ws, name)
);
alter table public.adat_secrets enable row level security;
revoke all on public.adat_secrets from anon, authenticated;
grant select on public.adat_secrets to service_role;

create or replace function public.adat_set_live(w text, p_name text, p_url text, p_key text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.adat_can_write(w) then raise exception 'Accès refusé'; end if;
  if p_url !~ '^https://' then raise exception 'L''adresse de l''API doit commencer par https://'; end if;
  insert into public.adat_secrets (ws, name, url, key, updated_by)
  values (w, p_name, trim(p_url), trim(p_key), auth.jwt() ->> 'email')
  on conflict (ws, name) do update set url = excluded.url, key = excluded.key, updated_at = now(), updated_by = excluded.updated_by;
end $$;
create or replace function public.adat_del_live(w text, p_name text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.adat_can_write(w) then raise exception 'Accès refusé'; end if;
  delete from public.adat_secrets where ws = w and name = p_name;
end $$;
revoke all on function public.adat_set_live(text,text,text,text), public.adat_del_live(text,text) from public;
grant execute on function public.adat_set_live(text,text,text,text), public.adat_del_live(text,text) to authenticated;

select 'ok' as resultat;
