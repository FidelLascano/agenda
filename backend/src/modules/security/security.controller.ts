
import { Body, Controller, Post } from '@nestjs/common'
import { cspViolations, backupLastSuccess, backupFailures } from '../../observability/metrics'

@Controller('csp')
export class SecurityController {
  @Post('report')
  report(@Body() b:any){
    try{
      cspViolations.inc()
      // simple log; en producción podría guardarse en audit_log
      // eslint-disable-next-line no-console
      console.warn('[CSP-REPORT]', JSON.stringify(b))
      return { ok: true }
    }catch(e){ return { ok:false } }
  }
}


@Post('backup/heartbeat')
heartbeat(@Body() b:any){
  const key = (b && b.key) || ''
  if (process.env.BACKUP_HEARTBEAT_KEY && key !== process.env.BACKUP_HEARTBEAT_KEY) return { ok:false }
  const ts = Math.floor(Date.now()/1000)
  backupLastSuccess.set(ts)
  return { ok:true, ts }
}

@Post('backup/failure')
failure(@Body() b:any){
  const key = (b && b.key) || ''
  if (process.env.BACKUP_HEARTBEAT_KEY && key !== process.env.BACKUP_HEARTBEAT_KEY) return { ok:false }
  backupFailures.inc()
  return { ok:true }
}
