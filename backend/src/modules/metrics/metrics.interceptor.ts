
import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common'
import { Observable, tap } from 'rxjs'
import { MetricsService } from './metrics.service'

@Injectable()
export class MetricsInterceptor implements NestInterceptor {
  constructor(private m: MetricsService){}
  intercept(ctx: ExecutionContext, next: CallHandler): Observable<any> {
    const req: any = ctx.switchToHttp().getRequest()
    const start = process.hrtime.bigint()
    return next.handle().pipe(tap({
      next: ()=> this.observe(req, 200),
      error: ()=> this.observe(req, req?.res?.statusCode || 500)
    }))
  }
  private observe(req: any, status: number){
    try{
      const end = process.hrtime.bigint()
      const seconds = Number(end - (req.__startTimeNs || 0n)) / 1e9 || 0
      const method = (req.method||'GET').toUpperCase()
      const route = (req.route?.path || req.path || req.url || '/unknown').replace(/[0-9a-f-]{6,}/g,':id')
      this.m.observeHttp(method, route, status, seconds)
    }catch{}
  }
}
