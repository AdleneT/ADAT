-- ADAT : jetons d'accès personnels pour le serveur MCP (8 déc. 2026).
-- Le jeton n'est montré qu'une fois ; seule son empreinte SHA-256 est gardée.
create table if not exists public.adat_tokens (
  id uuid primary key default gen_random_uuid(),
  ws text not null references public.adat_workspaces(id) on delete cascade,
  email text not null,
  name text not null,
  hash text not null unique,
  created_at timestamptz not null default now(),
  last_used timestamptz
);
alter table public.adat_tokens enable row level security;
revoke all on public.adat_tokens from anon, authenticated;
grant select, update on public.adat_tokens to service_role;

create or replace function public.adat_create_token(w text, p_name text) returns text
language plpgsql security definer set search_path = '' as $$
declare tok text;
begin
  if not public.adat_is_member(w) then raise exception 'Accès refusé'; end if;
  tok := 'adat_' || replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '');
  insert into public.adat_tokens (ws, email, name, hash)
  values (w, lower(auth.jwt() ->> 'email'), coalesce(nullif(trim(p_name), ''), 'Claude'), encode(sha256(convert_to(tok, 'UTF8')), 'hex'));
  return tok;
end $$;

create or replace function public.adat_list_tokens(w text)
returns table (id uuid, name text, created_at timestamptz, last_used timestamptz)
language sql stable security definer set search_path = '' as $$
  select t.id, t.name, t.created_at, t.last_used from public.adat_tokens t
  where public.adat_is_member(w) and t.ws = w and t.email = lower(auth.jwt() ->> 'email')
  order by t.created_at desc
$$;

create or replace function public.adat_revoke_token(p_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  delete from public.adat_tokens t
  where t.id = p_id and public.adat_is_member(t.ws)
    and (t.email = lower(auth.jwt() ->> 'email') or public.adat_is_admin(t.ws));
end $$;

revoke all on function public.adat_create_token(text,text), public.adat_list_tokens(text), public.adat_revoke_token(uuid) from public;
grant execute on function public.adat_create_token(text,text), public.adat_list_tokens(text), public.adat_revoke_token(uuid) to authenticated;

select 'ok' as resultat;
