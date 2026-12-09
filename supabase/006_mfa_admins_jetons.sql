-- ADAT : double authentification obligatoire pour les admins, jetons MCP qui expirent (9 déc. 2026).
-- À exécuter après 005. L'appli guide l'admin : à sa prochaine connexion, elle affiche le QR code
-- à scanner, puis demande le code à chaque connexion.

-- 1. Un admin n'a accès aux données qu'après son code (aal2). Les autres : comme avant
--    (code exigé seulement s'ils ont activé la double authentification).
create or replace function public.adat_is_member(w text) returns boolean
language sql stable security definer set search_path = '' as $$
  select public.adat_mfa_ok() and exists (
    select 1 from public.adat_members m
    where m.ws = w and m.email = lower(coalesce(auth.jwt() ->> 'email', ''))
      and (m.role <> 'admin' or coalesce(auth.jwt() ->> 'aal', 'aal1') = 'aal2')
  )
$$;
create or replace function public.adat_role(w text) returns text
language sql stable security definer set search_path = '' as $$
  select m.role from public.adat_members m
  where public.adat_mfa_ok() and m.ws = w and m.email = lower(coalesce(auth.jwt() ->> 'email', ''))
    and (m.role <> 'admin' or coalesce(auth.jwt() ->> 'aal', 'aal1') = 'aal2')
$$;

-- Chacun voit sa propre ligne d'accès, même avant le code : l'appli sait alors qu'il faut le demander.
drop policy if exists "chacun voit son accès" on public.adat_members;
create policy "chacun voit son accès" on public.adat_members
  for select to authenticated using (email = lower(coalesce(auth.jwt() ->> 'email', '')));

-- 2. Jetons MCP : date d'expiration (90 jours par défaut, 365 au plus) et niveau de connexion à la création.
alter table public.adat_tokens add column if not exists expires_at timestamptz;
alter table public.adat_tokens add column if not exists aal text;
-- Les jetons déjà créés restent valables 14 jours, le temps d'en créer un nouveau.
update public.adat_tokens set expires_at = least(coalesce(expires_at, now() + interval '14 days'), now() + interval '14 days') where aal is null;
alter table public.adat_tokens alter column expires_at set default now() + interval '90 days';
alter table public.adat_tokens alter column expires_at set not null;

drop function if exists public.adat_create_token(text, text, integer);
create or replace function public.adat_create_token(w text, p_name text, p_days integer) returns text
language plpgsql security definer set search_path = '' as $$
declare tok text; d integer := greatest(1, least(coalesce(p_days, 90), 365));
begin
  if not public.adat_is_member(w) then raise exception 'Accès refusé'; end if;
  if public.adat_role(w) = 'admin' and coalesce(auth.jwt() ->> 'aal', 'aal1') <> 'aal2' then
    raise exception 'Double authentification requise pour créer un jeton.';
  end if;
  tok := 'adat_' || replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '');
  insert into public.adat_tokens (ws, email, name, hash, expires_at, aal)
  values (w, lower(auth.jwt() ->> 'email'), coalesce(nullif(trim(p_name), ''), 'Claude'),
          encode(sha256(convert_to(tok, 'UTF8')), 'hex'), now() + make_interval(days => d), coalesce(auth.jwt() ->> 'aal', 'aal1'));
  -- Ménage : jetons expirés depuis plus de 30 jours.
  delete from public.adat_tokens t where t.expires_at < now() - interval '30 days';
  return tok;
end $$;
create or replace function public.adat_create_token(w text, p_name text) returns text
language sql security definer set search_path = '' as $$ select public.adat_create_token(w, p_name, 90) $$;

drop function if exists public.adat_list_tokens(text);
create or replace function public.adat_list_tokens(w text)
returns table (id uuid, name text, created_at timestamptz, last_used timestamptz, expires_at timestamptz)
language sql stable security definer set search_path = '' as $$
  select t.id, t.name, t.created_at, t.last_used, t.expires_at from public.adat_tokens t
  where public.adat_is_member(w) and t.ws = w and t.email = lower(auth.jwt() ->> 'email')
  order by t.created_at desc
$$;

revoke all on function public.adat_create_token(text,text,integer), public.adat_create_token(text,text), public.adat_list_tokens(text) from public;
grant execute on function public.adat_create_token(text,text,integer), public.adat_create_token(text,text), public.adat_list_tokens(text) to authenticated;

select 'ok' as resultat;
