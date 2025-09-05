
import { Injectable, OnModuleInit } from '@nestjs/common'
import { QueueService } from '../queues/queue.service'

@Injectable()
export class HoldsScheduler implements OnModuleInit {
  constructor(private queues: QueueService){}
  async onModuleInit(){
    const everyMs = Number(process.env.HOLD_SWEEP_INTERVAL_MS || '15000')
    await this.queues.holds().add('sweep', {}, { repeat: { every: everyMs } } as any)
  }
}
