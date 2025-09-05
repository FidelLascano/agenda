
#!/usr/bin/env bash
set -euo pipefail

: "${PGHOST:?PGHOST requerido}"
: "${PGPORT:=5432}"
: "${PGUSER:?PGUSER requerido}"
: "${PGPASSWORD:?PGPASSWORD requerido}"
: "${PGDATABASE:?PGDATABASE requerido}"
: "${BACKUP_DIR:=./backups}"
: "${BACKUP_RETENTION_DAYS:=14}"
: "${BACKUP_COMPRESS:=gzip}" # gzip|none

ts="$(date -u +%Y%m%dT%H%M%SZ)"
mkdir -p "$BACKUP_DIR"
outfile="${BACKUP_DIR}/${PGDATABASE}_${ts}.sql"

echo "[backup] pg_dump ${PGHOST}:${PGPORT}/${PGDATABASE} -> ${outfile}"
pg_dump --no-owner --no-privileges --format=p --host="$PGHOST" --port="$PGPORT" --username="$PGUSER" "$PGDATABASE" > "$outfile"

if [[ "$BACKUP_COMPRESS" == "gzip" ]]; then
  gzip -9 "$outfile"
  outfile="${outfile}.gz"
fi

echo "[backup] generado: ${outfile}"
echo "[backup] aplicando retención de ${BACKUP_RETENTION_DAYS} días"
find "$BACKUP_DIR" -type f -name "${PGDATABASE}_*.sql*" -mtime +${BACKUP_RETENTION_DAYS} -print -exec rm -f {} \; || true

# Salida para CI
echo "BACKUP_FILE=${outfile}" >> "$GITHUB_OUTPUT" 2>/dev/null || true


# === Cifrado opcional ===
: "${BACKUP_ENCRYPT:=none}"      # none|aes|pgp
# AES: requiere BACKUP_ENCRYPT_PASSPHRASE
# PGP: requiere BACKUP_GPG_RECIPIENT y opcionalmente BACKUP_GPG_PUBLIC_KEY (armored) para importar

encrypt_if_needed() {
  local infile="$1"
  local out="$infile"
  if [[ "$BACKUP_ENCRYPT" == "aes" ]]; then
    : "${BACKUP_ENCRYPT_PASSPHRASE:?Se requiere BACKUP_ENCRYPT_PASSPHRASE para AES}"
    out="${infile}.aes"
    echo "[backup] cifrando AES-256 (openssl pbkdf2) -> ${out}"
    openssl enc -aes-256-cbc -pbkdf2 -salt -in "$infile" -out "$out" -pass env:BACKUP_ENCRYPT_PASSPHRASE
    rm -f "$infile"
  elif [[ "$BACKUP_ENCRYPT" == "pgp" ]]; then
    : "${BACKUP_GPG_RECIPIENT:?Se requiere BACKUP_GPG_RECIPIENT para PGP}"
    if [[ -n "${BACKUP_GPG_PUBLIC_KEY:-}" ]]; then
      echo "$BACKUP_GPG_PUBLIC_KEY" | gpg --batch --import
    fi
    out="${infile}.gpg"
    echo "[backup] cifrando PGP para ${BACKUP_GPG_RECIPIENT} -> ${out}"
    gpg --batch --yes --trust-model always -o "$out" -r "$BACKUP_GPG_RECIPIENT" -e "$infile"
    rm -f "$infile"
  fi
  echo "$out"
}

outfile="$(encrypt_if_needed "$outfile")"

# === Upload opcional a S3/MinIO ===
: "${BACKUP_UPLOAD:=none}"    # none|s3
if [[ "$BACKUP_UPLOAD" == "s3" ]]; then
  : "${BACKUP_S3_BUCKET:?Se requiere BACKUP_S3_BUCKET}"
  : "${AWS_ACCESS_KEY_ID:?AWS_ACCESS_KEY_ID requerido}"
  : "${AWS_SECRET_ACCESS_KEY:?AWS_SECRET_ACCESS_KEY requerido}"
  : "${AWS_REGION:=us-east-1}"
  : "${BACKUP_S3_PREFIX:=}"
  : "${S3_ENDPOINT:=}"   # si se define, apunta a MinIO/otro endpoint S3

  cmd_extra=""
  if [[ -n "$S3_ENDPOINT" ]]; then
    cmd_extra="--endpoint-url $S3_ENDPOINT"
  fi
  if [[ -n "${BACKUP_S3_SSE:-}" ]]; then
    cmd_extra="$cmd_extra --sse ${BACKUP_S3_SSE}"
    if [[ -n "${BACKUP_S3_KMS_KEY_ID:-}" ]]; then
      cmd_extra="$cmd_extra --sse-kms-key-id ${BACKUP_S3_KMS_KEY_ID}"
    fi
  fi

  key="$(basename "$outfile")"
  dest="s3://${BACKUP_S3_BUCKET}/${BACKUP_S3_PREFIX}${key}"
  echo "[backup] subiendo a ${dest}"
  aws s3 cp "$outfile" "$dest" $cmd_extra
  echo "S3_URI=${dest}" >> "$GITHUB_OUTPUT" 2>/dev/null || true
fi
