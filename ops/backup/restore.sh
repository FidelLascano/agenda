
#!/usr/bin/env bash
set -euo pipefail

: "${PGHOST:?PGHOST requerido}"
: "${PGPORT:=5432}"
: "${PGUSER:?PGUSER requerido}"
: "${PGPASSWORD:?PGPASSWORD requerido}"
: "${PGDATABASE:?PGDATABASE requerido}"
: "${BACKUP_FILE:?Ruta al archivo .sql o .sql.gz requerida}"


# Si BACKUP_FILE es un s3://... descargarlo primero
tmpfile="$BACKUP_FILE"
if [[ "$BACKUP_FILE" == s3://* ]]; then
  : "${AWS_ACCESS_KEY_ID:?AWS_ACCESS_KEY_ID requerido para S3}"
  : "${AWS_SECRET_ACCESS_KEY:?AWS_SECRET_ACCESS_KEY requerido para S3}"
  : "${AWS_REGION:=us-east-1}"
  : "${S3_ENDPOINT:=}"
  tmpfile="$(mktemp)"
  echo "[restore] descargando $BACKUP_FILE"
  extra=""; [[ -n "$S3_ENDPOINT" ]] && extra="--endpoint-url $S3_ENDPOINT"
  aws s3 cp "$BACKUP_FILE" "$tmpfile" $extra
fi


# Desencriptar si es .gpg o .aes
if [[ "$tmpfile" == *.gpg ]]; then
  : "${BACKUP_GPG_PASSPHRASE:?Se requiere BACKUP_GPG_PASSPHRASE}"
  # Opcional: importar llave privada si viene por variable
  if [[ -n "${BACKUP_GPG_PRIVATE_KEY:-}" ]]; then
    echo "$BACKUP_GPG_PRIVATE_KEY" | gpg --batch --import
  fi
  echo "[restore] desencriptando PGP"
  dec="$(mktemp)"
  gpg --batch --yes --passphrase "$BACKUP_GPG_PASSPHRASE" -o "$dec" -d "$tmpfile"
  tmpfile="$dec"
fi

if [[ "$tmpfile" == *.aes ]]; then
  : "${BACKUP_ENCRYPT_PASSPHRASE:?Se requiere BACKUP_ENCRYPT_PASSPHRASE}"
  echo "[restore] desencriptando AES"
  dec="$(mktemp)"
  openssl enc -d -aes-256-cbc -pbkdf2 -in "$tmpfile" -out "$dec" -pass env:BACKUP_ENCRYPT_PASSPHRASE
  tmpfile="$dec"
fi

if [[ "$tmpfile" == *.gz ]]
; then
  echo "[restore] descomprimiendo $BACKUP_FILE"
  tmpfile="$(mktemp)"
  gunzip -c "$BACKUP_FILE" > "$tmpfile"
fi

echo "[restore] restaurando en ${PGHOST}:${PGPORT}/${PGDATABASE}"
# Modo seguro: crea DB si no existe; drop schema public y recrea
psql -h "$PGHOST" -p "$PGPORT" -U "$PGUSER" -d postgres -c "SELECT 1 FROM pg_database WHERE datname='${PGDATABASE}'" | grep -q 1 || createdb -h "$PGHOST" -p "$PGPORT" -U "$PGUSER" "$PGDATABASE"
psql -h "$PGHOST" -p "$PGPORT" -U "$PGUSER" -d "$PGDATABASE" -v ON_ERROR_STOP=1 -c "DROP SCHEMA IF EXISTS public CASCADE; CREATE SCHEMA public; GRANT ALL ON SCHEMA public TO public;"
psql -h "$PGHOST" -p "$PGPORT" -U "$PGUSER" -d "$PGDATABASE" -v ON_ERROR_STOP=1 -f "$tmpfile"

echo "[restore] OK"
if [[ "$tmpfile" != "$BACKUP_FILE" ]]; then rm -f "$tmpfile"; fi
