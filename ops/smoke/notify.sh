
#!/usr/bin/env bash
set -euo pipefail

# Usa variables de entorno .env para SMTP/Telegram/Discord/WhatsApp y SMOKE_*
echo "[smoke] compilando backend"
( cd backend && npm run build )

echo "[smoke] encolando mensajes de prueba"
( cd backend && SMOKE_EMAIL="${SMOKE_EMAIL:-}" SMOKE_TELEGRAM_TO="${SMOKE_TELEGRAM_TO:-}" SMOKE_DISCORD_WEBHOOK="${SMOKE_DISCORD_WEBHOOK:-}" SMOKE_WHATSAPP_TO="${SMOKE_WHATSAPP_TO:-}" npm run smoke:notify )
