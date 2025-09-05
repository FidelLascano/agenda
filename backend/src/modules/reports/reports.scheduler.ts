
import { Injectable, OnModuleInit, OnModuleDestroy, Logger } from '@nestjs/common'
import { ReportsService } from './reports.service'

@Injectable()
export class ReportsScheduler implements OnModuleInit, OnModuleDestroy {
  private timer: any
  private log = new Logger(ReportsScheduler.name)
  constructor(private reports: ReportsService){}

  onModuleInit(){
    const ms = Number(process.env.REPORTS_POLL_INTERVAL_MS || '30000')
    this.timer = setInterval(async ()=>{
      try {
        const res = await this.reports.processDue()
        if (res.processed>0) this.log.log(`Processed ${res.processed} reports`)
      } catch (e:any) {
        this.log.error('Report scheduler error: ' + e.message)
      }
    }, ms)
    this.log.log(`Report scheduler started, interval=${ms}ms`)
  }
  onModuleDestroy(){ if (this.timer) clearInterval(this.timer) }
}
