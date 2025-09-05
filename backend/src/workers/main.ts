
import '../observability/tracing'
import 'reflect-metadata'
import { QueueService } from '../modules/queues/queue.service'
import { Worker, JobsOptions } from 'bullmq'
import { DataSource } from 'typeorm'
import { AppModule } from '../modules/app.module'
import { NestFactory } from '@nestjs/core'
import { OutboxService } from '../modules/notifications/outbox.service'
import { EventsService } from '../modules/events/events.service'
import { outboxDLQ, circuitState } from '../observability/metrics'

function conn(){
  const url = process.env.REDIS_URL || 'redis://localhost:6379'
  const u = new URL(url)
  return { host: u.hostname, port: Number(u.port || 6379), db: Number(u.searchParams.get('db')||0), password: u.password || undefined }
}

async function bootstrap(){
  const app = await NestFactory.createApplicationContext(AppModule, { logger: ['log','error','warn'] })
  const outbox = app.get(OutboxService)
  const events = app.get(EventsService)

  const concurrencyOut = Number(process.env.QUEUE_CONCURRENCY_OUTBOX || '5')
  const concurrencyHolds = Number(process.env.QUEUE_CONCURRENCY_HOLDS || '1')
  const concurrencyReports = Number(process.env.QUEUE_CONCURRENCY_REPORTS || '2')

  const outboxWorker = new Worker('outbox', async job => {
    const recId = (job.data && job.data.id) || job.name
    try {
      await outbox.processOne(recId) // implementa un método que envíe una sola salida por id
    } catch (e:any) {
      // no-op: el propio outbox maneja attempts/DLQ
      throw e
    }
  }, { connection: conn(), prefix: process.env.QUEUE_PREFIX || 'agenda', concurrency: concurrencyOut })

  const holdsWorker = new Worker('holds_sweep', async job => {
    await events.processHolds(new Date())
  }, { connection: conn(), prefix: process.env.QUEUE_PREFIX || 'agenda', concurrency: concurrencyHolds })

  const reportsWorker = new Worker('report_run', async job => {
    const repId = job.data?.id
    await app.get(require('../modules/reports/reports.service').ReportsService).runNowById(repId)
  }, { connection: conn(), prefix: process.env.QUEUE_PREFIX || 'agenda', concurrency: concurrencyReports })

  outboxWorker.on('failed', (job, err) => { /* métricas via outbox */ })
  holdsWorker.on('failed', (job, err) => { /* observar si hace falta */ })
  reportsWorker.on('failed', (job, err) => { /* observar si hace falta */ })

  console.log('[worker] Workers started: outbox=%d holds=%d reports=%d', concurrencyOut, concurrencyHolds, concurrencyReports)
}
bootstrap().catch(e => { console.error(e); process.exit(1) })
