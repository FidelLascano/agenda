
# Runbook de Recuperación de Desastres (DR)

## Objetivos
- **RPO** (Recovery Point Objective): 24h (con backups diarios a las 02:00 UTC). Ajustable bajando la ventana del cron o con backups bajo demanda.
- **RTO** (Recovery Time Objective): ≤ 30 min para restaurar base de datos mediana desde último backup probado.

## Flujo de Backup
- Script: `ops/backup/backup.sh`
  - Genera dumps `pg_dump` en `./backups/<db>_<timestamp>.sql.gz`
  - Aplica **retención** (por defecto 14 días).
- CI Programado: `.github/workflows/backup.yml`
  - Ejecuta diario a las 02:00 UTC (o manual por `workflow_dispatch`).
  - Sube el archivo como **artifact** con retención de 30 días.
  - Requiere `secrets`: `PGHOST`, `PGPORT`, `PGUSER`, `PGPASSWORD`, `PGDATABASE`.

## Restauración
- Script: `ops/backup/restore.sh`
  - Acepta `.sql` o `.sql.gz`.
  - Crea la DB si no existe y **recrea el schema** `public` antes de importar.
- Verificación: `ops/backup/verify_restore.sh`
  - Restaura en una DB **temporal** (defina `PGDATABASE` a un nombre de prueba).
  - Verifica existencia de tablas clave: `outbox`, `audit_log`, `saved_reports`, `migrations`.
  - **Éxito** si todas existen.

## Procedimiento de DR (paso a paso)
1. **Detener** escrituras de la app (modo read-only o mantenimiento).
2. **Elegir** backup (último OK o anterior) desde `./backups/` o desde `Artifacts` de GitHub (descargar).
3. **Verificar** backup en DB temporal:
   ```bash
   export PGHOST=... PGPORT=... PGUSER=... PGPASSWORD=... PGDATABASE=agenda_verify
   BACKUP_FILE=backups/agenda_db_YYYYMMDDTHHMMSSZ.sql.gz bash ops/backup/verify_restore.sh
   ```
4. **Restaurar** a la DB productiva:
   ```bash
   export PGDATABASE=agenda_prod
   BACKUP_FILE=... bash ops/backup/restore.sh
   ```
5. **Smoke test** app (health, login, listar eventos).
6. **Habilitar** escrituras y **cerrar** ventana de mantenimiento.

## Buenas prácticas
- **Cifrado en repositorio externo** si saliera de la red (S3/Bucket con SSE-KMS).
- **Accesos mínimos**: secret de lectura únicamente para CI de backups.
- **Alertas**: monitorear fallos del workflow y del tamaño del backup (variaciones súbitas).

## Validaciones sugeridas
- **Copias locales**: `make db.backup` desde bastión.
- **Restore DR Drill** (trimestral): ejecutar `verify_restore.sh` + levantar app apuntando a DB verificada.
