
import { Injectable, Logger } from '@nestjs/common'
import Redis from 'ioredis'

@Injectable()
export class RedisCacheService {
  private client: Redis
  private log = new Logger(RedisCacheService.name)
  constructor(){
    const url = process.env.REDIS_URL || 'redis://localhost:6379'
    this.client = new Redis(url, { lazyConnect: true, maxRetriesPerRequest: 1 })
    this.client.on('error', (e)=> this.log.error(e.message))
  }
  async get<T=any>(key:string): Promise<T|null>{
    try { const s = await this.client.get(key); return s? JSON.parse(s) as T : null } catch { return null }
  }
  async set(key:string, value:any, ttlSec:number){
    try { await this.client.set(key, JSON.stringify(value), 'EX', ttlSec) } catch {/* noop */}
  }
  async del(key:string){ try { await this.client.del(key) } catch {/* noop */} }
  async flushPrefix(prefix:string){ try {
    const keys = await this.client.keys(prefix + '*'); if (keys.length) await this.client.del(keys as any)
  } catch {/* noop */} }
}
