# Agenda

## Calidad
![coverage](./badges/coverage.svg)

El badge se actualiza en cada ejecución de CI.


## Accesibilidad (v20)
- **Skip link** al contenido principal.
- **Landmarks** y jerarquía semántica (H1 por vista).
- **Focus management** y contraste AA (paleta ajustada).
- **Aria live region** para anuncios sutiles.

## i18n (v20)
- **es/en** con detección por navegador y persistencia en `localStorage`.
- Selector de idioma en el AppBar.
- Textos migrados a `t('...')` en vistas principales.

## UX
- **Skeletons** en cargas.
- **ErrorBoundary** de app.


## Auditoría y permisos (v21)
- **RBAC** con `@Roles` y **RolesGuard** (ADMIN, DOCENTE, ESTUDIANTE).
- **Guard JWT opcional**: en tests/dev permite fallback; en producción requiere `Authorization: Bearer ...`.
- **Reglas de ownership**: solo **owner** (DOCENTE) o **ADMIN** pueden editar eventos.
- **Políticas de registro**: ESTUDIANTE solo acciones sobre **sí mismo**; DOCENTE/ADMIN sobre terceros.
- **AuditLog** (tabla `audit_log`): bitácora de `events.create/update/register/confirm/cancel`, con actor y before/after.
- **Endpoint**: `GET /admin/audit` (solo ADMIN) con filtros básicos.
- **UI sensible a rol**: ocultamiento/deshabilitado de crear/editar en Calendario para ESTUDIANTE.


## Reportes avanzados & envíos programados (v22)
- **Saved reports** con filtros (rango, tipo, owner, ubicación) y canales (Email/Telegram/Discord/WhatsApp).
- **Scheduler** en background que ejecuta reportes y notifica a destinatarios (via Outbox).
- **Agregados**: por tipo, owner, ubicación y **serie temporal** por día.
- **Export CSV**: `GET /admin/reports/export.csv` con métricas agregadas.
- **FE**: página **Reportes** para crear/listar, correr **Run now** y exportar CSV.


## Backups & DR (v23)
- Scripts: `ops/backup/backup.sh`, `restore.sh`, `verify_restore.sh`.
- **Makefile**: `db.backup`, `db.verify`, `db.restore`.
- **CI programado** (`.github/workflows/backup.yml`): backup diario a las 02:00 UTC y artifact con retención 30 días.
- **Plantilla de entorno**: `.env.backup.example`.
- **Runbook**: `RUNBOOK_DR.md` con RPO/RTO, paso a paso y validaciones.


## Backups cifrados + S3/MinIO (v24)
- **Cifrado** opcional de backups: **AES-256 (OpenSSL)** o **PGP** (clave pública/privada).
- **Subida automática** a **S3/MinIO** vía `aws s3 cp` (con soporte de `S3_ENDPOINT`, SSE y KMS).
- **Restore** soporta descifrado y descarga directa desde `s3://...`.
- **CI** actualizado para habilitar cifrado y subida al definir **secrets**.


## Persistencia de Eventos/Registros + Auth estricta (v25)
- **Entidades y migraciones**: `event_types`, `events`, `registrations` (índices y parciales para waitlist).
- **EventsService** ahora usa **TypeORM Repos** (sin in-memory), manteniendo API existente.
- **Auth estricta**: `JwtAuthGuard` obligatorio; rutas ICS marcadas como `@Public()`.
- **Tests E2E** actualizados para usar `Authorization: Bearer <jwt>`.


## HoldsProcessor + limpieza FE + smokes (v26)
- **HoldsProcessor**: barrido automático de expiraciones (`HOLD_SWEEP_INTERVAL_MS`), métricas `holds_*` y logs.
- **FE limpio**: se removieron los controles de demo (cambio de Rol/User) del AppBar.
- **Smokes** de notificaciones:
  - CLI: `npm run build && npm run smoke:notify` (lee `SMOKE_*`).
  - Bash helper: `ops/smoke/notify.sh`.


## CSP per-request + Sentry sourcemaps BE (v29)
- **CSP por request con nonce**: middleware genera un `nonce` por solicitud y configura el header **CSP** (o **Report-Only**), sirviendo el **index.html** con el nonce inyectado.
- **ServeStatic**: el backend sirve `frontend/dist` y reemplaza `__CSP_NONCE__` en la ruta `/`/`/app`.
- **Sourcemaps backend**: `backend/tsconfig.json` con `sourceMap:true` y workflow `backend-release.yml` que sube mapas a **Sentry**.


## Integridad y API estable (v30)
- **DB**: CHECKs (`end_at > start_at`, `capacity >= 1`), índice único parcial en `registrations(event_id,user_id)` para estados activos, `pg_trgm` + GIN en `events.title`, índices por fechas/owner.
- **Concurrencia**: confirmación/promoción en transacción con locks (`pessimistic_write`, `SKIP LOCKED`) para evitar sobreasignación.
- **API**: prefijo **/api/v1** con compatibilidad legacy, errores uniformes, **paginación** y **ETag** en `GET /events`.
- **Swagger**: `/api/docs` con BearerAuth.
- **Tests**: e2e de concurrencia contra confirmaciones simultáneas.


## Redis cache + Idempotency-Key + Outbox DLQ/CB (v31)
- **Redis cache**: servicio `RedisCacheService` y caché en `GET /events` (TTL `CACHE_EVENTS_TTL`) e **ICS** (feed y por evento) con `ETag` y `304 Not Modified`.
- **Idempotency-Key**: `IdempotencyInterceptor` (global) para `POST /events/:id/(register|confirm|cancel)/:userId` basado en Redis (`IDEMPOTENCY_TTL`).
- **Outbox hardening**: migración `031_outbox_hardening.ts` añade `attempts`, `max_attempts`, `last_error_*`, `status` con **DEAD_LETTER**. **Circuit breaker** por canal y métrica de estado; a DLQ cuando supera `OUTBOX_MAX_ATTEMPTS`.
- **DevOps**: `redis` en `docker-compose.yml`; variables nuevas en `.env.example`.
- **Tests**: e2e de idempotencia; smoke para DLQ/CB dentro del processor.


## Workers BullMQ + OpenTelemetry (v32)
- **BullMQ**: colas dedicadas para `outbox`, `holds_sweep`, `report_run`. Productores en BE (OutboxService, HoldsScheduler) y **proceso worker** (`npm run worker`).
- **Holds**: barridos como **job repetitivo** (cada `HOLD_SWEEP_INTERVAL_MS`). Outbox encola por mensaje.
- **Docker**: servicio `worker` que ejecuta `dist/workers/main.js` (requiere build).
- **OpenTelemetry**: auto-instrumentación (http, express, ioredis, typeorm). Exporta a OTLP si `OTEL_EXPORTER_OTLP_ENDPOINT` está definido; si no, no envía.
- **Métricas**: se mantienen métricas de outbox/Holds y puedes correlacionar con trazas (`traceId`).

### Puesta en marcha
```bash
docker compose up -d db redis backend
docker compose exec backend npm run build
docker compose up -d worker
```

### Variables relevantes
```
QUEUE_PREFIX=agenda
QUEUE_CONCURRENCY_OUTBOX=5
QUEUE_CONCURRENCY_HOLDS=1
QUEUE_CONCURRENCY_REPORTS=2
OTEL_SERVICE_NAME=agenda-backend
OTEL_EXPORTER_OTLP_ENDPOINT=http://otel-collector:4318
```

> Recomendación: añade **Tempo** o **Jaeger** como backend de trazas y configura `OTEL_EXPORTER_OTLP_ENDPOINT`.


## Frontend base sólido (v33)
- **React Query**: proveedor global y hooks (`useEvents`, `useEvent`, `useRegs`, `useSavedReports`).
- **Formularios**: RHF + Zod (`EventFormRHF`, `eventSchema`).
- **Rutas protegidas**: `ProtectedRoute` por rol.
- **Accesibilidad**: `SkipLink` y `aria-live` global.
- **Code-splitting**: helper `lazyPage()`.


## v34 (P1) — Virtualización, tiempo real (SSE) y Playwright
- **Virtualización**: `VirtualizedRegistrationsTable` con **MUI DataGrid**.
- **SSE**: `GET /api/v1/events/:id/stream` publica contadores; hook FE `useEventCountersSSE(id)` los consume.
- **Endpoint** `GET /api/v1/events/:id/counters`.
- **Tests UI**: **Playwright** (`frontend/tests/ui/smoke.spec.ts`).
- **Docs**: `SMOKE_V33.md`.


## v35 (P2) — SSO/2FA + despliegues sin downtime
- **SSO (OIDC opcional):** endpoints `/api/v1/auth/oidc/login` y `/api/v1/auth/oidc/callback` con **openid-client**. Permite Auth0/Keycloak/Google (config por `.env`).
- **2FA TOTP:** `/api/v1/auth/2fa/setup` (QR + otpauth), `/enable` y `/verify` → emite **JWT con `mfa: true`** (TTL configurable). Se guardan `twofa_secret` cifrado (AES-256-GCM) y `twofa_enabled`.
- **Enforcement:** **`MfaEnforcedGuard`** global: para roles de `TWOFA_ENFORCE_FOR_ROLES` (default `ADMIN,DOCENTE`), si `twofa_enabled=true` exige que el JWT tenga `mfa=true`.
- **DB:** migración `035_users_twofa_columns.ts` agrega columnas e índice.
- **DevOps:** variables `OIDC_*` y `TWOFA_*`; guía **Expand–Migrate–Contract** (`MIGRATIONS_ZDT.md`) y script **`scripts/deploy_blue_green.sh`**.
- **Tests:** unit de TOTP + cifrado.

### Variables principales
```
OIDC_ENABLED=false
OIDC_ISSUER_URL=
OIDC_CLIENT_ID=
OIDC_CLIENT_SECRET=
OIDC_REDIRECT_URI=http://localhost:3000/api/v1/auth/oidc/callback
OIDC_SCOPES=openid profile email
OIDC_ALLOWED_EMAIL_DOMAIN=

TWOFA_ENABLED=true
TWOFA_ENFORCE_FOR_ROLES=ADMIN,DOCENTE
TWOFA_ENCRYPTION_KEY=change_me_32bytes_min_length________
TWOFA_TOKEN_TTL_MIN=15
```


## v36 (P1) — Lighthouse/axe en CI + PWA + CSP hardening
- **CSP (backend)**: política estricta con **helmet** (sin `unsafe-inline` en scripts, `style-src 'self' 'unsafe-inline'`, `img-src self data blob`, `frame-ancestors 'none'`). Referrer Policy: `no-referrer`.
- **PWA (frontend)**: `public/manifest.webmanifest`, `public/sw.js` y registro en `main.tsx`; íconos 192/512; `theme-color` en `index.html`.
- **Accesibilidad (axe)**: test **Playwright + @axe-core/playwright** en `tests/ui/a11y.spec.ts` (falla por violaciones críticas/serias).
- **Lighthouse CI**: `lighthouserc.json` con umbrales (Accesibilidad y Best Practices ≥ 0.90, Performance ≥ 0.80). Reporte guardado como artefacto `lhci-report/`.
- **CI (GitHub Actions)**: workflow `fe-ci-lighthouse-a11y.yml` que **build + serve dist** y ejecuta axe + Lighthouse.

### Scripts FE
```
npm run serve:dist   # servir build en 5173
npm run ci:lhci      # lighthouse-ci autorun (usa dist/)
npm run ci:a11y      # axe con Playwright
```

### Notas
- Si tu FE usa librerías que inyectan estilos dinámicos (ej. MUI), se mantiene `style-src 'unsafe-inline'`. Si más adelante migras a un nonce, podemos endurecer `style-src`.
- `sw.js` usa cache-first para shell y network-first para `/api/*`.


## v37 (P1) — i18n + zona horaria + RTL
- **Backend**: preferencias de usuario (`/api/v1/me/preferences`) para `locale` y `timezone`. Migración `037_users_locale_timezone.ts`. Defaults por `.env` (`DEFAULT_LOCALE`, `DEFAULT_TIMEZONE`).
- **Frontend**: **react-i18next** con es/en/ar, conmutación persistida en `localStorage`. **RTL** soportado con `stylis-rtl` + `@emotion/cache`. `EventFormRHF` ahora usa claves i18n.
- **Accesibilidad/UX**: `LanguageSwitcher` listo para colocar en el layout; `RtlProvider` ajusta `dir` y `lang` del `<html>`.
- **Tests UI**: `i18n.spec.ts` (cambio de idioma persiste y refleja textos).


## v37.1 (P1) — i18n en layout + preferencias UI
- **AppBar** con título traducido y **LanguageSwitcher** integrado, además de **PreferencesDialog** para guardar idioma y zona horaria (persisten vía `/me/preferences`).
- **Hook** `useUserPreferences` (React Query) para GET/PUT.
- **Tabla** virtualizada con cabeceras traducidas (i18n).
- **Título de documento** dinámico vía `t('app.title')`.


## v38 (P1) — Timezones y localización en UI
- **dayjs + timezone**: formateo **LL/LLL** según idioma y zona horaria del usuario (preferencias en `/me/preferences`).
- **Provider `TimeLocaleProvider`**: aplica `i18n.language` y `timezone` al runtime (actualiza al cambiar).
- **Tabla**: `VirtualizedRegistrationsTable` muestra fechas con `formatDateTime()` (p. ej., `LLL`).
- **Form**: `EventFormRHF` presenta helper con fecha/hora local derivada del ISO.
- **Números**: helper `formatNumber()` (Intl) y **`CountersChips`** con etiquetas traducidas.


## v39 (P1) — Observabilidad & Rendimiento
- **Métricas Prometheus** en backend: `http_requests_total`, `http_request_duration_seconds` (histogram), y gauges de colas BullMQ.
- **/metrics** expuesto (Prometheus scrape cada 10s).
- **Stack de monitoreo** vía Docker Compose: **Prometheus (9090)**, **Grafana (3001)**, **Tempo (3200)**, **OTel Collector (4318)**.
- **Grafana** con datasources y **dashboard** `Agenda — Overview` (HTTP, p95, colas).
- **Alertas** (`ops/prometheus/alerts.yml`): ErrorRate, p95, backlog outbox, DLQ.
- **k6** (ops/k6): escenarios **crear+notificar** y **registro masivo** con umbrales p95/error rate.
- **Runbooks**: `RUNBOOKS.md` con SLOs, diagnóstico y remediación.

### Uso rápido
```bash
# Levantar monitoreo junto al stack
docker compose up -d prometheus tempo otel-collector grafana

# Apuntar backend a Collector (si no estaba)
# backend/.env: OTEL_EXPORTER_OTLP_ENDPOINT=http://otel-collector:4318
```


### Archivos actualizados (v54)
- `docker-compose.yml` **corregido** (indentación y servicios sin duplicados)
- `docker-compose.override.yml` para dev (montajes + comandos)
- `.env.example` **completo** (raíz) + `backend/.env.example` + `frontend/.env.example`


## v57.2 — Deep Fix (compat Nest 10)
- Ajustadas versiones **independientes** de `@nestjs/*`:  
  - `@nestjs/axios` **^3.0.1**, `@nestjs/config` **^3.1.1**, `@nestjs/passport` **^10.0.3**, `@nestjs/jwt` **^10.2.0**, `@nestjs/serve-static` **^4.0.0**.
- Docker/Compose/env como en v57, manteniendo Frontend 3000→80 (Nginx) y Backend 4000.
- **Post-actualización (backend):**
  ```bash
  cd backend
  rm -rf node_modules package-lock.json
  npm install
  docker compose build backend workers --no-cache
  docker compose up -d backend
  ```
