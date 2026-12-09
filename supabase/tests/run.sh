#!/bin/bash
# Lance les migrations sur un Postgres nu puis les vérifications. Usage : PGHOST=… PGPORT=… PGUSER=postgres supabase/tests/run.sh
set -euo pipefail
cd "$(dirname "$0")/.."
export PGOPTIONS="-c client_min_messages=warning"
P="psql -v ON_ERROR_STOP=1 -q"
$P -c "drop database if exists adat_test" -c "create database adat_test"
for f in tests/00_stub_supabase.sql schema.sql 002_securite.sql 003_mfa_coffre.sql 004_mcp.sql tests/10_donnees.sql 005_fiches_roles_factures.sql 006_mfa_admins_jetons.sql; do
  $P -d adat_test -f "$f" > /dev/null
done
# pg_cron et pg_net sont imités par le stub.
grep -v "^create extension" 007_automatisations_emails.sql | $P -d adat_test > /dev/null
PGOPTIONS="-c client_min_messages=notice" $P -d adat_test -f tests/20_verifs.sql 2>&1 | grep -E "ok :|ÉCHEC|ERROR" | sed "s/^.*NOTICE:  //"
exit ${PIPESTATUS[0]}
