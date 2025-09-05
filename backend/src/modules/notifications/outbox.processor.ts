
import { Injectable, OnModuleInit, OnModuleDestroy, Logger } from '@nestjs/common'
import { OutboxService } from './outbox.service'

@Injectable()
export class OutboxProcessor implements OnModuleInit, OnModuleDestroy {
  private timer: any
  private log = new Logger(OutboxProcessor.name)

  constructor(private outbox: OutboxService){}

  onModuleInit() {
    const ms = Number(process.env.OUTBOX_POLL_INTERVAL_MS || '10000')
    this.timer = setInterval(async () => {
      try {
        const res = await this.outbox.processDue()
        if (res.processed>0) this.log.log(`Processed ${res.processed} outbox items`)
      } catch (e:any) {
        this.log.error('Outbox processor error: ' + e.message)
      }
    }, ms)
    this.log.log(`Outbox processor started, interval=${ms}ms`)
  }

  onModuleDestroy() {
    if (this.timer) clearInterval(this.timer)
  }
}


private isCircuitOpen(channel:string){
  const windowMs = Number(process.env.CB_WINDOW_MS || '60000')
  const threshold = Number(process.env.CB_THRESHOLD || '5')
  const now = Date.now()
  const arr = (this.failureWin[channel]||[]).filter(t => now - t < windowMs)
  this.failureWin[channel] = arr
  return arr.length >= threshold
}

private noteFailure(channel:string){
  const now = Date.now()
  const arr = (this.failureWin[channel]||[])
  arr.push(now)
  this.failureWin[channel] = arr
}

// Sobrescribe o envuelve el envío real
private async guardedSend(rec:any){
  const ch = rec.channel
  if (this.isCircuitOpen(ch)) {
    // aplazar: set RETRY y avanza
    rec.status = 'RETRY'; rec.attempts = (rec.attempts||0) + 1
    rec.last_error_code = 'CIRCUIT_OPEN'
    rec.last_error_at = new Date()
    await this.repo.save(rec)
    return
  }

  try {
    await this.send(rec) // método original de envío por adaptador
    rec.status = 'SENT'
    await this.repo.save(rec)
  } catch (e:any) {
    this.noteFailure(ch)
    rec.attempts = (rec.attempts||0) + 1
    rec.last_error_code = String(e?.code || e?.name || 'ERR_SEND')
    rec.last_error_at = new Date()
    if (rec.attempts >= (rec.max_attempts || Number(process.env.OUTBOX_MAX_ATTEMPTS || '8'))){
      await this.toDLQ(rec, rec.last_error_code)
    } else {
      rec.status = 'RETRY'
      await this.repo.save(rec)
    }
  }
}


async processOne(recId:string){
  const rec = await this.repo.findOne({ where: { id: recId as any } }) as any
  if (!rec) return
  await this.guardedSend(rec)
}
