
#!/usr/bin/env bash
set -euo pipefail

# Verifica que el dump se restaure y que existan tablas clave
: "${PGHOST:?PGHOST requerido}"
: "${PGPORT:=5432}"
: "${PGUSER:?PGUSER requerido}"
: "${PGPASSWORD:?PGPASSWORD requerido}"
: "${PGDATABASE:?PGDATABASE temporal para verificación (se creará/recreará)}"
: "${BACKUP_FILE:?Ruta al archivo .sql o .sql.gz requerida}"

export PGDATABASE

echo "[verify] restaurando temporalmente para verificación"
SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
"$SCRIPT_DIR/restore.sh"

echo "[verify] comprobando tablas clave"
required=("outbox" "audit_log" "saved_reports" "migrations")
for t in "${required[@]}"; do
  psql -h "$PGHOST" -p "$PGPORT" -U "$PGUSER" -d "$PGDATABASE" -tAc "SELECT to_regclass('public.${t}') IS NOT NULL" | grep -q true || { echo "[verify] falta tabla ${t}"; exit 1; }
done

echo "[verify] OK — restauración válida"
