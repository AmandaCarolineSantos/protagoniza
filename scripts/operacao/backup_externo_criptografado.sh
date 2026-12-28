#!/usr/bin/env bash
# Rotina de backup local + criptografia AES-256-CBC (PBKDF2) + copia externa via rclone (Google Drive dedicado).
# Requisitos na VPS:
#   - Chave de criptografia protegida em /home/deploy/.config/protagoniza/backup.key (chmod 600, fora do Git)
#   - Remote rclone configurado (ex.: gdrive-protagoniza:backups-protagoniza) via `rclone config`
#   - Execucao segura contra concorrencia via flock (/tmp/protagoniza-backup.lock)
#   - Retencao automatica de 30 dias local e remota apenas para arquivos protagoniza_auto_* e exclusoes_auto_*

set -euo pipefail
umask 077

LOCK_FILE="${PROTAGONIZA_BACKUP_LOCK:-/tmp/protagoniza-backup.lock}"
exec 9>"${LOCK_FILE}"
if ! flock -n 9; then
  echo "$(date -u +%Y-%m-%dT%H:%M:%SZ) SKIP outra execucao de backup ja esta em andamento"
  exit 0
fi

PROJECT_DIR="${PROTAGONIZA_PROJECT_DIR:-/home/deploy/protagoniza}"
BACKUP_DIR="${PROTAGONIZA_BACKUP_DIR:-/var/backups/protagoniza}"
KEY_FILE="${PROTAGONIZA_BACKUP_KEY_FILE:-/home/deploy/.config/protagoniza/backup.key}"
RCLONE_REMOTE="${PROTAGONIZA_RCLONE_REMOTE:-}"
RETENTION_DAYS="${PROTAGONIZA_BACKUP_RETENTION_DAYS:-30}"

STAMP="$(date -u +%Y%m%dT%H%M%SZ)"
DUMP_FILE="${BACKUP_DIR}/protagoniza_auto_${STAMP}.dump"
LEDGER_FILE="${BACKUP_DIR}/exclusoes_auto_${STAMP}.jsonl"

mkdir -p "${BACKUP_DIR}"
chmod 700 "${BACKUP_DIR}"

cd "${PROJECT_DIR}"

# 1. Backup local consistente (pg_dump -Fc) + SHA-256
docker compose -f compose.vps.yaml --env-file .env.vps exec -T postgres \
  pg_dump -U postgres -d protagoniza -Fc --no-owner --no-acl < /dev/null > "${DUMP_FILE}"
chmod 600 "${DUMP_FILE}"
sha256sum "${DUMP_FILE}" > "${DUMP_FILE}.sha256"
chmod 600 "${DUMP_FILE}.sha256"

# 2. Preservacao do registro de exclusoes (quando existente) + SHA-256
HAS_LEDGER=0
if docker compose -f compose.vps.yaml --env-file .env.vps exec -T backend test -f /var/lib/protagoniza/exclusoes.jsonl < /dev/null; then
  docker compose -f compose.vps.yaml --env-file .env.vps exec -T backend cat /var/lib/protagoniza/exclusoes.jsonl < /dev/null > "${LEDGER_FILE}"
  chmod 600 "${LEDGER_FILE}"
  sha256sum "${LEDGER_FILE}" > "${LEDGER_FILE}.sha256"
  chmod 600 "${LEDGER_FILE}.sha256"
  HAS_LEDGER=1
fi

# 3. Criptografia AES-256-CBC + PBKDF2 antes de sair da VPS e envio via rclone (se configurado)
if [ -n "${RCLONE_REMOTE}" ]; then
  if [ ! -r "${KEY_FILE}" ]; then
    echo "$(date -u +%Y-%m-%dT%H:%M:%SZ) ERROR chave de criptografia ausente em ${KEY_FILE}" >&2
    exit 1
  fi
  STAGE_DIR="$(mktemp -d "${BACKUP_DIR}/.stage_${STAMP}_XXXXXX")"
  trap 'rm -rf "${STAGE_DIR}"' EXIT
  chmod 700 "${STAGE_DIR}"

  ENC_DUMP="${STAGE_DIR}/$(basename "${DUMP_FILE}").enc"
  openssl enc -aes-256-cbc -pbkdf2 -iter 200000 -salt -in "${DUMP_FILE}" -out "${ENC_DUMP}" -pass "file:${KEY_FILE}"
  chmod 600 "${ENC_DUMP}"
  # Encrypt-then-MAC (HMAC-SHA256 autenticado sobre o texto cifrado) + SHA-256
  openssl dgst -sha256 -mac HMAC -macopt "key:$(cat "${KEY_FILE}")" -r "${ENC_DUMP}" | awk '{print $1}' > "${ENC_DUMP}.hmac"
  chmod 600 "${ENC_DUMP}.hmac"
  (cd "${STAGE_DIR}" && sha256sum "$(basename "${ENC_DUMP}")" > "$(basename "${ENC_DUMP}").sha256")
  cp "${DUMP_FILE}.sha256" "${STAGE_DIR}/$(basename "${DUMP_FILE}").plain.sha256"

  if [ "${HAS_LEDGER}" -eq 1 ]; then
    ENC_LEDGER="${STAGE_DIR}/$(basename "${LEDGER_FILE}").enc"
    openssl enc -aes-256-cbc -pbkdf2 -iter 200000 -salt -in "${LEDGER_FILE}" -out "${ENC_LEDGER}" -pass "file:${KEY_FILE}"
    chmod 600 "${ENC_LEDGER}"
    openssl dgst -sha256 -mac HMAC -macopt "key:$(cat "${KEY_FILE}")" -r "${ENC_LEDGER}" | awk '{print $1}' > "${ENC_LEDGER}.hmac"
    chmod 600 "${ENC_LEDGER}.hmac"
    (cd "${STAGE_DIR}" && sha256sum "$(basename "${ENC_LEDGER}")" > "$(basename "${ENC_LEDGER}").sha256")
    cp "${LEDGER_FILE}.sha256" "${STAGE_DIR}/$(basename "${LEDGER_FILE}").plain.sha256"
  fi

  rclone copy "${STAGE_DIR}" "${RCLONE_REMOTE}" --transfers 1 --checkers 1 --retries 2
  # Retencao remota de 30 dias somente para backups automaticos
  rclone delete "${RCLONE_REMOTE}" --min-age "${RETENTION_DAYS}d" --include "protagoniza_auto_*" --include "exclusoes_auto_*"
  echo "$(date -u +%Y-%m-%dT%H:%M:%SZ) OK local=${DUMP_FILE} remote=${RCLONE_REMOTE} ledger=${HAS_LEDGER}"
else
  echo "$(date -u +%Y-%m-%dT%H:%M:%SZ) OK local=${DUMP_FILE} remote=NAO_CONFIGURADO ledger=${HAS_LEDGER}"
fi

# 4. Expiracao local apos 30 dias (preservando backups manuais pre-deploy)
find "${BACKUP_DIR}" -maxdepth 1 -type f \( -name 'protagoniza_auto_*' -o -name 'exclusoes_auto_*' \) -mtime "+${RETENTION_DAYS}" -delete
