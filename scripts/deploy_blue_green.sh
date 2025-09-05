
#!/usr/bin/env bash
set -euo pipefail

STACK=${STACK:-agenda}
APP_COLOR=${APP_COLOR:-green}   # green o blue
COMPOSE=${COMPOSE:-docker compose}

echo "[1/6] Build imágenes backend/frontend"
$COMPOSE build backend frontend

echo "[2/6] Levantar stack $APP_COLOR"
$COMPOSE -f docker-compose.yml up -d db redis backend frontend worker

echo "[3/6] Migrar DB"
$COMPOSE exec -T backend npm run db:migrate

echo "[4/6] Healthcheck"
curl -fsS http://localhost:3000/metrics >/dev/null || (echo "metrics FAIL" && exit 1)

echo "[5/6] Cambiar tráfico (ajusta tu proxy fuera de este script)"
echo ">> Actualiza Nginx/Proxy a backend:$APP_COLOR"

echo "[6/6] Monitoreo activo 10m (Ctrl+C para salir)"
for i in {1..10}; do echo "minuto $i/10"; sleep 60; done

echo "OK"
