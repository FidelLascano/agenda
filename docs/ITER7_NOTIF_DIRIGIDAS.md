
# Iteración 7 — Notificaciones dirigidas (uno o varios estudiantes)

## Backend
- **Endpoint** `POST /events/:id/notify` (ADMIN/DOCENTE):
  - Body:
    ```json
    { "user_ids": ["..."], "registrants": true, "subject": "Opcional", "message": "Opcional" }
    ```
  - Un docente solo puede notificar a **sus estudiantes** (relación `teacher_students`) y/o a los **registrados de su evento** si él es owner.
  - Usa preferencias por usuario y registra **logs auditables**.

## Frontend
- En **Eventos → Acciones → Notificar**:
  - Modal con **Autocomplete múltiple** para seleccionar estudiantes.
  - **Checkbox** “Enviar a todos los registrados”.
  - Campos de **asunto** y **mensaje** (opcionales). Si se omiten, se envía un texto por defecto con título/fecha/lugar.
  - Feedback por **Snackbar**.

## QA
```bash
docker compose exec backend npm run build
docker compose exec backend npm run db:migrate

# Notificar a 2 estudiantes (docente)
curl -X POST -H "content-type: application/json" -H "Authorization: Bearer $TEACHER"   -d '{"user_ids":["<S1>","<S2>"],"message":"Recordatorio"}'   http://localhost:3000/events/<EVENT_ID>/notify | jq

# Notificar a todos los registrados
curl -X POST -H "content-type: application/json" -H "Authorization: Bearer $TEACHER"   -d '{"registrants":true}'   http://localhost:3000/events/<EVENT_ID>/notify | jq
```
