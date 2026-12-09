-- Vérifications des droits, des factures et des automatisations (échoue au premier écart).
\set ON_ERROR_STOP 1
create or replace function pg_temp.as_user(e text, aal text default 'aal1') returns void language sql as $$
  select set_config('request.jwt.claims', json_build_object('email', e, 'aal', aal, 'sub', gen_random_uuid())::text, false) $$;
create or replace function pg_temp.ok(c boolean, msg text) returns void language plpgsql as $$
begin if c is not true then raise exception 'ÉCHEC : %', msg; end if; raise notice 'ok : %', msg; end $$;
create or replace function pg_temp.refused(q text, msg text) returns void language plpgsql as $$
begin
  begin execute q; exception when others then raise notice 'ok : % (%)', msg, sqlerrm; return; end;
  raise exception 'ÉCHEC : % (accepté alors qu''il devait être refusé)', msg;
end $$;

select pg_temp.ok((select count(*) from adat_records where ws = 'yoload') = 7, 'migration : 7 fiches');
select pg_temp.ok((select rec_keys @> '{c,tasks,docs,gm.projets}' from adat_workspaces where id = 'yoload'), 'migration : rubriques en fiches');
select pg_temp.ok((select data = '{"cfg":{"x":1}}' from adat_docs where k = 'gm'), 'migration : gm garde ses réglages');
select pg_temp.ok((select count(*) from adat_docs_avant_005) = 9, 'migration : copie de sécurité');
select pg_temp.ok((select count(*) from adat_invoice_ledger) = 1, 'registre : facture existante inscrite');

set role authenticated;
select pg_temp.as_user('mal@x.fr');
select pg_temp.ok((select count(*) from adat_records where k = 'docs') = 0, 'technicien : ne voit pas les factures');
select pg_temp.as_user('cam@x.fr');
select pg_temp.ok((select count(*) from adat_records where k = 'docs') = 2, 'commercial : voit les factures');
select pg_temp.refused($$update adat_records set data = data || '{"iss":"2026-12-09","num":"F-2026-002"}' where k = 'docs' and id = 'd2'$$, 'commercial : ne peut pas émettre');
select pg_temp.refused($$update adat_records set deleted = true where k = 'c' and id = 'c2'$$, 'commercial : ne peut pas supprimer');
select pg_temp.refused($$insert into adat_docs (ws, k, data) values ('yoload', 'roles', '{"cam":"admin"}') on conflict (ws, k) do update set data = excluded.data$$, 'commercial : ne peut pas changer les rôles');
insert into adat_records (ws, k, id, data) values ('yoload', 'c', 'c4', '{"id":"c4","soc":"Secret","acl":[]}');
select pg_temp.as_user('mal@x.fr');
select pg_temp.ok((select count(*) from adat_records where id = 'c4') = 0, 'fiche réservée : invisible pour les autres');
select pg_temp.as_user('hug@x.fr');
select pg_temp.refused($$insert into adat_records (ws, k, id, data) values ('yoload', 'c', 'c5', '{"id":"c5"}')$$, 'lecture seule : aucune écriture');
select pg_temp.as_user('ine@x.fr', 'aal1');
select pg_temp.ok((select count(*) from adat_records) = 0, 'admin sans double authentification : aucun accès');
select pg_temp.as_user('ine@x.fr', 'aal2');
select pg_temp.ok((select count(*) from adat_records where id = 'c4') = 1, 'admin : voit la fiche réservée');
select pg_temp.refused($$update adat_records set data = jsonb_set(data, '{lines,0,p}', '999') where k = 'docs' and id = 'd1'$$, 'facture émise : lignes verrouillées');
select pg_temp.refused($$update adat_records set deleted = true where k = 'docs' and id = 'd1'$$, 'facture émise : pas de suppression');
update adat_records set data = data || '{"st":"paye"}' where k = 'docs' and id = 'd1';
select pg_temp.ok((select data ->> 'st' = 'paye' from adat_records where id = 'd1'), 'facture émise : le statut de paiement change');
update adat_records set data = data || '{"iss":"2026-12-09T00:00:00Z","num":"F-2026-002","type":"facture","lines":[{"q":1,"p":50}]}' where k = 'docs' and id = 'd2';
select pg_temp.refused($$insert into adat_records (ws, k, id, data) values ('yoload', 'docs', 'd9', '{"id":"d9","type":"facture","num":"F-2026-002","iss":"2026-12-09"}')$$, 'numéro de facture unique');
select pg_temp.refused($$insert into adat_docs (ws, k, data) values ('yoload', 'c', '[]') on conflict (ws, k) do update set data = excluded.data$$, 'ancienne appli : rubrique en fiches protégée');
select pg_temp.ok(length(adat_create_token('yoload', 'test', 30)) = 69, 'jeton MCP créé');
reset role;
select pg_temp.ok((select count(*) from adat_invoice_ledger) = 2 and (select prev_hash is not null from adat_invoice_ledger order by seq desc limit 1), 'registre chaîné');
select pg_temp.refused($$update adat_invoice_ledger set num = 'x'$$, 'registre : ajout seul');

-- Automatisations côté serveur.
insert into adat_records (ws, k, id, data, pos) values ('yoload', 'rules', 'r1', '{"id":"r1","on":true,"trig":"deal-won","act":"task","text":"Lancer {client} ({montant})","days":2,"who":"mal","n":0}', 1);
update adat_workspaces set rec_keys = rec_keys || '{rules,deals,notifs}'::text[] where id = 'yoload';
set role authenticated;
select pg_temp.as_user('cam@x.fr');
insert into adat_records (ws, k, id, data, pos) values ('yoload', 'c', 'c9', '{"id":"c9","soc":"ACME"}', 9);
insert into adat_records (ws, k, id, data, pos) values ('yoload', 'deals', 'dl1', '{"id":"dl1","t":"Site","cid":"c9","m":12000,"st":"nego","o":"cam"}', 1);
update adat_records set data = data || '{"st":"gagne"}' where k = 'deals' and id = 'dl1';
reset role;
select pg_temp.ok(exists (select 1 from adat_records where k = 'tasks' and data ->> 't' = 'Lancer ACME (12 000 €)' and data ->> 'o' = 'mal'), 'règle « affaire gagnée » exécutée par la base');
select pg_temp.ok(exists (select 1 from adat_mail_queue where kind = 'tache' and to_email = 'mal@x.fr'), 'e-mail « nouvelle tâche » en file');
select set_config('request.jwt.claims', '', false);
insert into adat_records (ws, k, id, data, pos) values ('yoload', 'docs', 'd5', '{"id":"d5","type":"facture","num":"F-2026-005","iss":"2026-11-01","st":"attente","due":"2026-11-02","cid":"c9","lines":[]}', 5);
select public.adat_morning('yoload');
select pg_temp.ok(exists (select 1 from adat_records where k = 'tasks' and data ->> 'doc' = 'd5'), 'relance de la facture échue');
select pg_temp.ok((select count(*) from cron.job) = 2, 'tâches planifiées');
