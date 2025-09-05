
import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common'
import { Observable, from } from 'rxjs'
import { map, mergeMap } from 'rxjs/operators'
import { RedisCacheService } from '../cache/redis-cache.service'

const WHITELIST = [
  /^\/events\/[^/]+\/register\/[^/]+$/i,
  /^\/events\/[^/]+\/confirm\/[^/]+$/i,
  /^\/events\/[^/]+\/cancel\/[^/]+$/i,
]

@Injectable()
export class IdempotencyInterceptor implements NestInterceptor {
  constructor(private cache: RedisCacheService){}
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const req: any = context.switchToHttp().getRequest()
    const res: any = context.switchToHttp().getResponse()
    const key = req.headers['idempotency-key']
    if (!key || req.method !== 'POST') return next.handle()

    if (!WHITELIST.some(rx => rx.test(req.url))) return next.handle()

    const userId = req.user?.id || 'anon'
    const cacheKey = `idem:${userId}:${req.method}:${req.url}:${key}`
    const ttl = Number(process.env.IDEMPOTENCY_TTL || '300')

    return from(this.cache.get<any>(cacheKey)).pipe(
      mergeMap(hit => {
        if (hit){
          res.setHeader('Idempotency-Cache', 'HIT')
          return from(Promise.resolve(hit))
        }
        return next.handle().pipe(map(async body => {
          await this.cache.set(cacheKey, body, ttl)
          res.setHeader('Idempotency-Cache', 'MISS')
          return body
        }))
      }),
      mergeMap(x => x as any)
    )
  }
}
