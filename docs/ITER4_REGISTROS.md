
# Iteración 4 — Registro de Estudiantes (self + docente)

## Backend
- **Idempotente**: registrar/cancelar sin duplicar estados.
- **Estados**: `REGISTERED`, `CANCELLED`, `WAITLIST` (+ `waitlist_position`).
- **Cupo**: si `events.capacity` está lleno → entra a `WAITLIST` y se promueve por orden FIFO al liberarse cupo.
- **Relación docente-estudiante**: los docentes solo pueden registrar/cancelar estudiantes **vinculados** en `teacher_students`.

### Endpoints
- `POST /events/:id/register` — self
- `POST /events/:id/register/:studentId` — docente/admin
- `POST /events/:id/cancel` — self
- `POST /events/:id/cancel/:studentId` — docente/admin
- `GET /events/:id/registrations` — lista + contadores
- `GET /users?role=ESTUDIANTE&q=...` — búsqueda para autocomplete

## Frontend
- **Acciones** en la lista: *Registrarme*, *Cancelar*, *Registrar estudiante* (dialog con Autocomplete).
- Feedback con **Snackbars**.
- Mantiene paginación server-side y formulario con **DateTimePickers**.

## QA rápido
```bash
docker compose exec backend npm run build
docker compose exec backend npm run db:migrate

# Registro self (OK/Idempotente)
curl -s -X POST http://localhost:3000/events/<EVENT_ID>/register -H "Authorization: Bearer $TOKEN" | jq

# Cancelación self (OK/Idempotente)
curl -s -X POST http://localhost:3000/events/<EVENT_ID>/cancel -H "Authorization: Bearer $TOKEN" | jq

# Docente registra a su estudiante (si existe relación)
curl -s -X POST http://localhost:3000/events/<EVENT_ID>/register/<STUDENT_ID> -H "Authorization: Bearer $TEACHER_TOKEN" | jq

# Ver registros
curl -s http://localhost:3000/events/<EVENT_ID>/registrations -H "Authorization: Bearer $TOKEN" | jq
```
