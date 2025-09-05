
import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common'
import { EventsService } from './events.service'
import { holdsExpired, holdsSweepRuns } from '../../observability/metrics'

@Injectable()
export class HoldsProcessor implements OnModuleInit, OnModuleDestroy {
  private timer: any
  private readonly log = new Logger(HoldsProcessor.name)
  constructor(private events: EventsService){}

  onModuleInit(){
    const ms = Number(process.env.HOLD_SWEEP_INTERVAL_MS || '15000')
    this.timer = setInterval(async ()=>{
      try {
        const res = await this.events.processHolds(new Date())
        holdsSweepRuns.inc()
        if (res.expired > 0) holdsExpired.inc(res.expired)
        if (res.expired > 0) this.log.log(`Holds expirados: ${res.expired}`)
      } catch (e:any) {
        this.log.error('Holds sweep error: '+ (e?.message || e))
      }
    }, ms)
    this.log.log(`HoldsProcessor iniciado (intervalo=${ms}ms)`)
  }
  onModuleDestroy(){ if (this.timer) clearInterval(this.timer) }
}
