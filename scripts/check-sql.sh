#!/usr/bin/env bash
# Aplica las migraciones sobre un Postgres vacío (con el shim de Supabase) y ejecuta las comprobaciones.
# Uso: PGHOST=... PGPORT=... PGUSER=postgres ./scripts/check-sql.sh
set -euo pipefail
cd "$(dirname "$0")/.."
DB="ct0_check_$$"
psql -q -v ON_ERROR_STOP=1 -c "create database $DB" >/dev/null
trap 'psql -q -c "drop database if exists $DB" >/dev/null' EXIT
psql -q -v ON_ERROR_STOP=1 -d "$DB" -f supabase/tests/local/supabase_shim.sql
for f in supabase/migrations/*.sql; do psql -q -v ON_ERROR_STOP=1 -d "$DB" -f "$f"; done
for f in supabase/tests/local/*_checks.sql; do psql -q -v ON_ERROR_STOP=1 -d "$DB" -f "$f"; done
