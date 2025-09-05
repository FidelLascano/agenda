
# Runbooks — On-call

## SLOs
- Disponibilidad API: 99.9% mensual.
- p95 HTTP < 500ms.
- Error 5xx < 2% 5m.

## Alertas (Prometheus)
- **HighErrorRate**: >2% 5xx por 5m → Prioridad: Page.
- **SlowP95**: p95 > 500ms por 10m → Ticket. Revisar DB o saturación.
- **QueueBacklog (outbox)**: waiting > 100 por 10m.
- **DLQItems**: failed > 0 por 5m.

## Diagnóstico rápido
1. Revisar **Grafana** (http://localhost:3001): panel *Overview*.
2. Si p95 alto: inspeccionar **Tempo** → trazas lentas y spans con más latencia.
3. Si backlog en outbox: subir **concurrency** del worker o replicas; revisar **proveedor** caído.
4. Si DLQ > 0: mirar logs de job (OutboxProcessor), reintentar manualmente o corregir credenciales.

## Remediación
- Escalar **worker**: `docker compose up -d --scale worker=3`.
- Aumentar `QUEUE_CONCURRENCY_OUTBOX` y reiniciar worker.
- Cambiar proveedor de canal (fallback) y **rotar secretos** si es un 401/403.
- Si DB lenta: revisar índices y conexiones activas; aplicar `VACUUM (ANALYZE)` fuera de horas pico.

## Post-mortem
- Exportar gráficos de Grafana y muestras de trazas Tempo.
- Documentar causa raíz, tiempo de detección, MTTR y acciones preventivas.
