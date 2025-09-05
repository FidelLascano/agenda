
import { Response } from 'express'
import { RedisCacheService } from '../cache/redis-cache.service'

export async function serveWithCache(res: Response, cache: RedisCacheService, key: string, ttl: number, builder: ()=>Promise<{etag:string, body:string, contentType:string}>) {
  const ifNone = (res as any).req?.headers?.['if-none-match']
  const cached = await cache.get<any>(key)
  if (cached && ifNone === cached.etag) { return res.status(304).send() }
  const data = cached || await builder()
  res.set('Content-Type', data.contentType || 'text/plain; charset=utf-8')
  res.set('ETag', data.etag)
  if (!cached) await cache.set(key, data, ttl)
  return res.status(200).send(data.body)
}
