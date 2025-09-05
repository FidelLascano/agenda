
# Iteración 6 — Preferencias de Notificación + Logs Auditables

## Backend
- **Tabla `notifications`** con: usuario, canal, plantilla, asunto, texto, estado (`SENT`/`FAILED`/`DRY_RUN`), timestamp.
- **Endpoints**:
  - `GET /me/notifications` — obtiene preferencias del usuario autenticado.
  - `PATCH /me/notifications` — actualiza preferencias y datos de contacto.
  - `GET /notifications?mine=1` — lista tus notificaciones (opcional `limit`).
  - `GET /notifications?user_id=...` — solo ADMIN.
- **Logs** automáticos desde `NotificationsService.notifyUser()` y en DRY-RUN.

## Frontend
- Página **Notificaciones** en **/app/settings/notifications**:
  - Switches por canal + campos de contacto.
  - **Guardar** preferencias.
  - **Listado** de notificaciones recientes con estado y canal.

## QA
```bash
docker compose exec backend npm run build
docker compose exec backend npm run db:migrate

# Obtener prefs
curl -H "Authorization: Bearer $TOKEN" http://localhost:3000/me/notifications | jq

# Actualizar prefs
curl -X PATCH -H "content-type: application/json" -H "Authorization: Bearer $TOKEN"   -d '{"allow_telegram":true,"telegram_id":"123456"}'   http://localhost:3000/me/notifications | jq

# Ver mis logs
curl -H "Authorization: Bearer $TOKEN" "http://localhost:3000/notifications?mine=1&limit=10" | jq
```
