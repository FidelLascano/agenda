

## v8 (P0)
- Gestión de **Usuarios** (ADMIN): listar/buscar, crear/editar, baja lógica, **importar CSV** (name,email,role,password?). 
- **Relación Docente–Estudiante** (ADMIN/Docente): listar, vincular y desvincular alumnos.
- Administración de **Tipos de Evento** (ADMIN): CRUD completo.
- UI: páginas **Usuarios** y **Tipos de Evento**; menú visible solo para **ADMIN**.
- Seguridad cumplida: validaciones estrictas, hashing **argon2id**, RBAC a endpoints.
- Sin placeholders; tests y seeds se mantienen operativos.


## v9
- **P0** Exportaciones: `GET /events/:id/registrations/export.csv` y `export.xlsx` (Excel).
- **P0** Métricas de negocio: `GET /metrics/business` (JSON) y `GET /metrics/business/export.csv`; contadores Prometheus (`registrations_*_total`).
- **P1** CI: GitHub Actions (build, migraciones, tests unit + e2e smoke).
- **P1** Tests: unit (`exports.util`) y e2e (smoke `/metrics`).

### Próximos refinamientos
- **P0** e2e con base real (spinning app) para endpoints de Users/Events con Supertest + TypeORM test db.
- **P1** Dashboards (FE) para métricas business, con filtros por rango y tipo de evento.


## v11 (P1)
- **Dashboard de métricas (FE)**: nueva página **/app/admin/metrics** (solo ADMIN) con:
  - Filtros por **rango de fechas** y **tipo de evento** (Autocomplete).
  - **Barras** por tipo (`registered/waitlist/cancelled`) y **línea temporal** por día.
  - Exportación directa **CSV** con los filtros aplicados.
- **Backend**: endpoints de métricas extendidos:
  - `GET /metrics/business` ahora acepta `type_id`.
  - Nuevos: `GET /metrics/business/by-type` y `GET /metrics/business/timeseries`.
  - `GET /metrics/business/export.csv` acepta `type_id`.


## v12 (P1)
- **E2E ampliado** con suites adicionales:
  - `users-import.e2e-spec.ts`: importación CSV (create/update).
  - `notifications-directed.e2e-spec.ts`: envío dirigido y verificación de logs (ADMIN).
  - `exports.e2e-spec.ts`: export CSV/XLSX de registros.
  - `permissions.e2e-spec.ts`: accesos denegados para roles no autorizados.
  - `waitlist-promotion.e2e-spec.ts`: promoción automática desde lista de espera.
  - `teacher-restrictions.e2e-spec.ts`: un docente no gestiona alumnos de otro.
- **Corrección**: e2e principal ahora **regenera tokens** con IDs reales tras crear usuarios.


## v14 (P1)
- Mocks/Spies de notificaciones por canal (Email/Telegram/Discord/WhatsApp) para tests sin side effects.
- Jest setup con limpieza de mocks tras cada test.
- Tests nuevos:
  - Unit: `notifications.channels.unit.spec.ts` (aserciones por canal + log guardado).
  - E2E: `notifications-channels.e2e-spec.ts` (spies sobre instancia real y verificación de envíos).


## v15 (P1)
- **Coverage & Quality Gates**: Jest con **umbrales** (`lines>=85%`, `branches>=75%`, `functions>=80%`, `statements>=85%`).
- **CI**: ejecuta tests con cobertura, genera **badge** (`badges/coverage.svg`) y sube **artifact HTML** de `backend/coverage`.
- **README**: sección *Calidad* con badge de cobertura actualizado por CI.


## v16 (P0)
- **Outbox productivo** (tabla `outbox` + servicio + procesador) con **idempotencia** (`dedupe_key`) y **backoff exponencial** con jitter.
- **Adapters reales**: SMTP (nodemailer), Telegram Bot API, Discord Webhook, WhatsApp (Twilio o Meta Cloud API) — configurables por `.env` o **Vault**.
- **Métricas por canal**: encolados, intentos, enviados, fallidos, latencia por intento (Prometheus).
- **DevOps**: variables en `.env.example`, soporte de Vault (KV v2) vía `VAULT_*`.
- **Criterios**: los fallos **no bloquean** transacciones (se encola y reintenta); reintentos verificables; counters por canal.


## v17 (P0)
- **E2E Outbox**: prueba específica que simula falla de adapter EMAIL y verifica transición **QUEUED → RETRY → SENT** con lectura directa de la tabla `outbox`.
- **Calendario avanzado (FE)**: nueva página **/app/calendar** (FullCalendar) con **drag&drop**, **resize**, creación/edición rápida y soporte de **RRULE**.
- **ICS**: endpoints
  - `GET /events/:id/export.ics` para descargar un evento individual.
  - `GET /events/feed.ics?user_id=&from=&to=` para feed completo filtrable.


## v18 (P1)
- **E2E Outbox por canal**: `outbox-channels.e2e-spec.ts` — mocks de adapters **Telegram/Discord/WhatsApp**; se aserta `SENT` y que cada adapter fue invocado con los parámetros correctos.
- **E2E ICS**: `events-ics.e2e-spec.ts` — valida descarga de `.ics` individual y feed, con cabeceras `text/calendar` y contenido `VCALENDAR/VEVENT` (incluye `RRULE`).


## v19 (P0)
- **Aforo & Waitlist robusto**:
  - Registro crea **HOLD temporal** cuando hay cupo libre (confirmación requerida dentro de `HOLD_SECONDS`).
  - Si no hay cupo: **WAITLIST** con posición ordenada.
  - **Confirmación** (`POST /events/:id/confirm/:userId`) transforma HOLD → REGISTERED.
  - **Cancelación** promueve al **siguiente** de la lista a HOLD y envía **notificación** (Outbox EMAIL).
  - **Expiración de holds**: barrido que marca **EXPIRED** y promueve al siguiente con notificación.
  - **Export CSV** incluye `hold_expires_at`.
- **E2E específicos**:
  - `hold-confirm-cancel-promotion.e2e-spec.ts`
  - `hold-expiration-promotion.e2e-spec.ts`
- **.env**: `HOLD_SECONDS`, `HOLD_SWEEP_INTERVAL_MS`.


## v20 (P1)
- **Accesibilidad**: skip link, landmarks, `aria-live`, tema con contraste AA, encabezados semánticos y foco consistente.
- **i18n**: soporte **es/en** con `react-i18next` + detección y persistencia; selector de idioma en AppBar.
- **UX**: skeletons de carga y `ErrorBoundary` de aplicación.


## v21 (P0)
- **Auditoría**: entidad/migración/servicio/controlador para `audit_log`; escritura en eventos clave (create/update/register/confirm/cancel).
- **Permisos finos (RBAC)**: `@Roles`, `RolesGuard`, `JwtOptionalGuard`; ownership en updates; políticas self/third-party.
- **E2E**: `permissions-audit.e2e-spec.ts` verifica 403 en estudiante editando, ediciones válidas por owner/admin y registro de auditoría.
- **Frontend**: UI contextual por rol (botones crear/editar ocultos si ESTUDIANTE) + selector de rol/usuario para demo.


## v22 (P1)
- **Backend**: entidad `SavedReport`, servicio/controlador de reportes, scheduler en background, agregados avanzados y export CSV.
- **Frontend**: nueva página Admin **Reportes** (creación/listado y `Run now` + Export CSV).
- **E2E**: `reports-scheduler.e2e-spec.ts` verifica creación → runNow → scheduler (Outbox EMAIL) → export CSV.
- **DevOps**: `REPORTS_POLL_INTERVAL_MS` en `.env.example`.


## v23 (P1)
- **Backups & DR Runbook**:
  - Scripts de **backup/restore/verify** con `pg_dump` y chequeos de tablas clave.
  - **Workflow** de GitHub Actions: ejecución diaria y **artifact** retenido 30 días (usa secrets `PG*`).
  - **Makefile** con atajos y `.env.backup.example`.
  - **RUNBOOK_DR.md** detallando RPO/RTO y procedimientos.


## v24 (P1)
- **Cifrado de backups**: AES-256 (OpenSSL) o PGP (recipient/import de llave) configurable por entorno.
- **Integración S3/MinIO**: subida automática desde `backup.sh` con soporte de endpoints y **SSE/KMS**.
- **Restore/Verify**: soportan archivos `.gpg`/`.aes` y fuentes `s3://...` con descarga + descifrado.
- **CI**: workflow de backups ahora lee secrets (`BACKUP_ENCRYPT`, `BACKUP_UPLOAD`, `BACKUP_S3_*`, `S3_ENDPOINT`, `AWS_*`, `BACKUP_GPG_*`) para cifrar y subir.
- **Documentación**: RUNBOOK de DR actualizado con pasos de descifrado y S3.


## v25 (P0)
- **Persistencia real** para **Eventos** y **Registros**: entidades `EventEntity`, `RegistrationEntity`, `EventTypeEntity` y migración `025_events_regs_tables.ts` (índices y parciales).
- **Refactor BE**: `EventsService` ahora con repos TypeORM (HOLD/WAITLIST/REGISTERED/EXPIRED/CANCELLED) sobre DB.
- **Auth estricta**: `JwtAuthGuard` en controladores (ICS como `@Public()`).
- **Pruebas**: suites E2E ajustadas para usar JWT en endpoints protegidos.


## v26 (P1)
- **Processor** de expiración de holds en background con métricas (`holds_expired_total`, `holds_sweep_runs_total`).
- **Frontend**: limpieza de UI de demo (removidos botones de cambio de rol/usuario).
- **Ops**: scripts de **smoke** para notificaciones (`backend/src/cli/smoke-notify.ts`, `ops/smoke/notify.sh`) y variables `SMOKE_*` en `.env.example`.


## v29 (P1)
- **CSP per-request** con nonce aleatorio (middleware) y **serving** del frontend desde Nest con inyección del nonce.
- **Helmet** se mantiene (sin CSP embebido) para cabeceras comunes.
- **Sourcemaps** del backend subidos a **Sentry** mediante workflow de GitHub Actions (`backend-release.yml`).


## v30 (P0)
- DB: constraints y performance (pg_trgm, índices, únicos parciales).
- BE: transacciones concurrentes para confirm/promote; filtro global de errores; prefix `/api/v1` con compat legacy; ETag y paginación de eventos.
- Docs/CI: Swagger en `/api/docs`; e2e de concurrencia.


## v31 (P1)
- Cache Redis para listados/ICS, Idempotency-Key en POST sensibles.
- Outbox con DLQ y Circuit Breaker por canal (+ métricas nuevas).
- Docker: servicio Redis; .env con REDIS_URL/TTLs; e2e de Idempotency.


## v32 (P1)
- Colas **BullMQ**: outbox/holds/report, worker dedicado, encolado desde servicios.
- **Holds** como job repetitivo; Outbox envía por mensaje con backoff.
- **OpenTelemetry** tracing habilitado con auto-instrumentación y export OTLP.
- Docker: nuevo servicio `worker`; envs de colas/tracing en `.env.example`.


## v33 (P0)
- FE: React Query + RHF/Zod, hooks de datos, ProtectedRoute, A11y (skip link + live region), util de code-splitting.


## v34 (P1)
- FE: Virtualización con MUI DataGrid y hook SSE de contadores.
- BE: SSE controller `/events/:id/stream`, servicio realtime y endpoint `/events/:id/counters`.
- Tests: Playwright smoke; Docs: SMOKE_V33.md.


## v35 (P2)
- BE: SSO OIDC opcional; 2FA TOTP con cifrado y guard global para roles sensibles.
- DB: migración aditiva 035 (sin downtime).
- DevOps: guía Expand–Migrate–Contract y script blue/green.
- Tests: unit totp + cifrado.


## v36 (P1)
- BE: CSP con helmet (policy estricta, sin inline scripts).
- FE: PWA (manifest + service worker + registro) e iconos.
- CI: GitHub Actions con Lighthouse CI (budgets) y a11y con axe+Playwright.


## v37 (P1)
- BE: endpoint de preferencias y migración de `locale`/`timezone` (con defaults).
- FE: i18n (es/en/ar) + soporte RTL y traducción del formulario de eventos.
- Tests: Playwright i18n.


## v37.1 (P1)
- FE: AppBarShell con LanguageSwitcher + PreferencesDialog (persistencia en backend).
- FE: VirtualizedRegistrationsTable usa i18n en columnas.
- FE: Título del documento según idioma.


## v38 (P1)
- FE: dayjs-timezone + localizedFormat; Provider para aplicar locale/tz por usuario.
- FE: Tabla y formularios formatean fechas localmente; chips de contadores localizados.


## v39 (P1)
- BE: prom-client + interceptor global; /metrics y gauges de BullMQ.
- DevOps: Prometheus, Grafana, Tempo, OTel Collector; dashboard y alertas.
- Perf: scripts k6 y RUNBOOKS de operación.


## v54 (infra)
- Corrige `docker-compose.yml` (indentación, elimina duplicados, agrega Redis y workers).
- Agrega `.env.example` raíz (todas las variables) y sincroniza envs de backend/frontend.


## v57.2 (deps)
- Corrige `@nestjs/axios`, `@nestjs/config`, `@nestjs/passport`, `@nestjs/jwt`, `@nestjs/serve-static` para Nest v10 (evita `ETARGET`/`ERESOLVE`).


## 2025-09-05 – v58.5 (hotfix)

- Fix: Missing `src/ormconfig.ts` now added; Nest `AppModule` and TypeORM CLI share the same options.
- Fix: `src/data-source.ts` now exports `AppDataSource` for CLI and keeps `createDataSource()` for scripts.
- Fix: Package scripts now include `typeorm:dev` and `migration:run:dev` with `-d src/data-source.ts`.
- Chore: Added `scripts/verify-local.sh` to self-verify build + migrations locally.
- Docs: Backend README includes Local Verification section.
- Chore: Ensured `backend/.env.example` contains required DB_* keys.
