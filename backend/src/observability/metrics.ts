
import client from 'prom-client';
import { Request, Response, NextFunction } from 'express';

export const registry = new client.Registry();
const httpRequestDuration = new client.Histogram({
  name: 'http_request_duration_seconds',
  help: 'HTTP request duration',
  labelNames: ['method', 'path', 'status'],
  buckets: [0.05, 0.1, 0.3, 0.5, 1, 2, 5]
});

client.collectDefaultMetrics({ register: registry });
registry.registerMetric(httpRequestDuration);

export function metricsMiddleware(req: Request, res: Response, next: NextFunction) {
  const end = httpRequestDuration.startTimer({ method: req.method, path: req.path });
  res.on('finish', () => end({ status: String(res.statusCode) }));
  next();
}


export const registrationsRegistered = new client.Counter({
  name: 'registrations_registered_total',
  help: 'Total de registros confirmados',
})
export const registrationsWaitlist = new client.Counter({
  name: 'registrations_waitlist_total',
  help: 'Total de ingresos a lista de espera',
})
export const registrationsCancelled = new client.Counter({
  name: 'registrations_cancelled_total',
  help: 'Total de cancelaciones de registro',
})

registry.registerMetric(registrationsRegistered)
registry.registerMetric(registrationsWaitlist)
registry.registerMetric(registrationsCancelled)


export const outboxEnqueued = new client.Counter({ name: 'outbox_enqueued_total', help: 'Mensajes encolados', labelNames: ['channel'] })
export const outboxSent = new client.Counter({ name: 'outbox_sent_total', help: 'Mensajes enviados', labelNames: ['channel'] })
export const outboxFailed = new client.Counter({ name: 'outbox_failed_total', help: 'Mensajes fallidos', labelNames: ['channel'] })
export const outboxAttempt = new client.Counter({ name: 'outbox_attempt_total', help: 'Intentos de envío', labelNames: ['channel'] })
export const outboxLatency = new client.Histogram({ name: 'outbox_attempt_duration_seconds', help: 'Duración intento de envío', labelNames: ['channel','status'], buckets:[0.1,0.3,0.5,1,2,5,10] })

registry.registerMetric(outboxEnqueued); registry.registerMetric(outboxSent); registry.registerMetric(outboxFailed); registry.registerMetric(outboxAttempt); registry.registerMetric(outboxLatency)


export const reportsSent = new client.Counter({ name: 'reports_sent_total', help: 'Reportes enviados', labelNames: ['channel'] })
export const reportsFailed = new client.Counter({ name: 'reports_failed_total', help: 'Reportes fallidos', labelNames: ['channel'] })
registry.registerMetric(reportsSent); registry.registerMetric(reportsFailed)


export const holdsExpired = new client.Counter({ name: 'holds_expired_total', help: 'Holds expirados por barrido' })
export const holdsSweepRuns = new client.Counter({ name: 'holds_sweep_runs_total', help: 'Barridos de holds ejecutados' })
registry.registerMetric(holdsExpired); registry.registerMetric(holdsSweepRuns)


export const cspViolations = new client.Counter({ name: 'csp_violations_total', help: 'Reportes de violación CSP' })
registry.registerMetric(cspViolations)

export const backupLastSuccess = new client.Gauge({ name: 'backup_last_success_unixtime', help: 'Época del último backup exitoso reportado' })
registry.registerMetric(backupLastSuccess)

export const backupFailures = new client.Counter({ name: 'backup_failures_total', help: 'Backups fallidos reportados por CI' })
registry.registerMetric(backupFailures)


export const outboxDLQ = new client.Counter({ name: 'outbox_dead_letter_total', help: 'Mensajes enviados a DLQ' }); registry.registerMetric(outboxDLQ)
export const circuitOpen = new client.Counter({ name: 'circuit_open_total', help: 'Circuit breakers abiertos por canal' }); registry.registerMetric(circuitOpen)
export const circuitState = new client.Gauge({ name: 'circuit_state', help: '0 cerrado, 1 abierto', labelNames: ['channel'] as const }); registry.registerMetric(circuitState)
