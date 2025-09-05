import { QueueService } from '../queues/queue.service'

import { Injectable } from '@nestjs/common'
import { InjectRepository } from '@nestjs/typeorm'
import { Repository } from 'typeorm'
import { OutboxEntity, OutboxChannel } from './outbox.entity'
import { outboxEnqueued, outboxAttempt, outboxFailed, outboxSent, outboxLatency } from '../../observability/metrics'
import { SecretsService } from '../secrets/secrets.service'
import { EmailSmtpAdapter } from './adapters/email.smtp'
import { TelegramAdapter } from './adapters/telegram.adapter'
import { DiscordAdapter } from './adapters/discord.adapter'
import { WhatsAppAdapter } from './adapters/whatsapp.adapter'

function backoffMs(retry: number) {
  const base = 30_000 // 30s
  const max = 60 * 60 * 1000 // 1h
  const jitter = Math.floor(Math.random() * 5_000)
  return Math.min(base * Math.pow(2, retry), max) + jitter
}

@Injectable()
export class OutboxService {
  private email: EmailSmtpAdapter
  private telegram: TelegramAdapter
  private discord: DiscordAdapter
  private whatsapp: WhatsAppAdapter
  private concurrency = Number(process.env.SEND_CONCURRENCY || '5')

  constructor(
    private queues: QueueService, 
    @InjectRepository(OutboxEntity) private repo: Repository<OutboxEntity>,
    private secrets: SecretsService
  ){
    this.email = new EmailSmtpAdapter(secrets)
    this.telegram = new TelegramAdapter(secrets)
    this.discord = new DiscordAdapter()
    this.whatsapp = new WhatsAppAdapter(secrets)
  }

  async enqueue(item: Partial<OutboxEntity> & { channel: OutboxChannel }) {
    const dedupe = item.dedupe_key
    if (dedupe) {
      const exists = await this.repo.findOne({ where: { dedupe_key: dedupe } })
      if (exists) return exists
    }
    const row = this.repo.create({ ...item, status: 'QUEUED', retry_count: 0, next_attempt_at: new Date() })
    const saved = await this.repo.save(row)
    outboxEnqueued.labels(item.channel).inc()
    return saved
  }

  async processDue(now = new Date()) {
    const items = await this.repo.createQueryBuilder('o')
      .where("(o.status='QUEUED' OR o.status='RETRY') AND (o.next_attempt_at IS NULL OR o.next_attempt_at <= :now)", { now })
      .orderBy('o.created_at', 'ASC').limit(this.concurrency).getMany()
    await Promise.all(items.map(i => this.processOne(i)))
    return { processed: items.length }
  }

  private async processOne(i: OutboxEntity) {
    const endTimer = outboxLatency.labels(i.channel, 'attempt').startTimer()
    outboxAttempt.labels(i.channel).inc()
    try {
      if (i.channel === 'EMAIL' && i.to) await this.email.send(i.to, i.subject || undefined, i.message || '')
      else if (i.channel === 'TELEGRAM' && i.to) await this.telegram.send(i.to, i.message || '')
      else if (i.channel === 'DISCORD' && i.to) await this.discord.send(i.to, i.message || '')
      else if (i.channel === 'WHATSAPP' && i.to) await this.whatsapp.send(i.to, i.message || '')
      i.status = 'SENT'
      i.last_error = null
      await this.repo.save(i)
      outboxSent.labels(i.channel).inc()
      endTimer({ status: 'ok' } as any)
    } catch (e:any) {
      i.retry_count += 1
      const maxRetries = Number(process.env.OUTBOX_MAX_RETRIES || '8')
      i.last_error = e?.message || String(e)
      if (i.retry_count >= maxRetries) {
        i.status = 'FAILED'
        outboxFailed.labels(i.channel).inc()
      } else {
        i.status = 'RETRY'
        i.next_attempt_at = new Date(Date.now() + backoffMs(i.retry_count))
      }
      await this.repo.save(i)
      endTimer({ status: 'error' } as any)
    }
  }
}
