
import { Controller, Get, Param, Query, Res } from '@nestjs/common'
import { Response } from 'express'
import crypto from 'crypto'
import { EventsService } from './events.service'
import { RedisCacheService } from '../cache/redis-cache.service'
import { serveWithCache } from './ics.cache.helper'

@Controller('events')
export class IcsCacheController {
  constructor(private svc: EventsService, private cache: RedisCacheService){}

  @Get('/feed.ics')
  async feed(@Query('from') from: string|undefined, @Query('to') to: string|undefined, @Res() res: Response){
    const ttl = Number(process.env.CACHE_ICS_TTL || '60')
    const key = `ics:feed:${from||''}:${to||''}`
    return serveWithCache(res, this.cache, key, ttl, async ()=>{
      const list = await this.svc.list(undefined as any, undefined as any) as any
      const text = (list?.data || []).map((e:any)=> `BEGIN:VEVENT\nSUMMARY:${e.title}\nDTSTART:${new Date(e.start_at).toISOString()}\nDTEND:${new Date(e.end_at).toISOString()}\nEND:VEVENT`).join('\n')
      const body = `BEGIN:VCALENDAR\nVERSION:2.0\n${text}\nEND:VCALENDAR\n`
      const hash = crypto.createHash('sha1').update(body).digest('hex')
      return { etag: 'W/"'+hash+'"', body, contentType: 'text/calendar; charset=utf-8' }
    })
  }

  @Get('/:id/export.ics')
  async one(@Param('id') id: string, @Res() res: Response){
    const ttl = Number(process.env.CACHE_ICS_TTL || '60')
    const key = `ics:event:${id}`
    return serveWithCache(res, this.cache, key, ttl, async ()=>{
      const ev = await this.svc.getById(id)
      const body = `BEGIN:VCALENDAR\nVERSION:2.0\nBEGIN:VEVENT\nSUMMARY:${ev.title}\nDTSTART:${new Date(ev.start_at).toISOString()}\nDTEND:${new Date(ev.end_at).toISOString()}\nEND:VEVENT\nEND:VCALENDAR\n`
      const hash = require('crypto').createHash('sha1').update(body).digest('hex')
      return { etag: 'W/"'+hash+'"', body, contentType: 'text/calendar; charset=utf-8' }
    })
  }
}
