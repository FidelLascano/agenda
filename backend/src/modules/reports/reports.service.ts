
import { Injectable } from '@nestjs/common'
import { InjectRepository } from '@nestjs/typeorm'
import { Repository } from 'typeorm'
import { SavedReport } from './saved-report.entity'
import { EventsService } from '../events/events.service'
import { outboxEnqueued } from '../../observability/metrics'
import { OutboxService } from '../notifications/outbox.service'

type Filters = { from?: string, to?: string, type_id?: string, owner_id?: string, location?: string }

@Injectable()
export class ReportsService {
  constructor(
    @InjectRepository(SavedReport) private repo: Repository<SavedReport>,
    private events: EventsService,
    private outbox: OutboxService
  ){}

  async create(ownerId: string, name: string, filters: Filters, channels: string[], recipients: any, frequency: string='DAILY', time_of_day?: string, timezone?: string){
    const next = new Date(Date.now() + 60_000) // primer run en 1 min (por defecto)
    const row = this.repo.create({ owner_id: ownerId, name, filters, channels: channels as any, recipients, frequency: frequency as any, time_of_day: time_of_day || null, timezone: timezone || null, next_run_at: next })
    return await this.repo.save(row)
  }
  async list(ownerId: string){
    return this.repo.find({ where: { owner_id: ownerId }, order: { created_at: 'DESC' } })
  }
  async runNow(id: string){
    const row = await this.repo.findOneByOrFail({ id })
    const data = await this.build(row.filters || {})
    return { ok: true, data, report: { id: row.id, name: row.name } }
  }
  async build(filters: Filters){
    // Pull events list and compute aggregations
    const list = await this.events.listForUser(undefined, filters.from, filters.to)
    let items = list.data || []
    if (filters.type_id) items = items.filter((e:any)=>e.type_id===filters.type_id)
    if (filters.owner_id) items = items.filter((e:any)=>e.owner_id===filters.owner_id)
    if (filters.location) items = items.filter((e:any)=>String(e.location||'')===filters.location)

    // Aggregates
    const byType: Record<string, number> = {}
    const byOwner: Record<string, number> = {}
    const byLocation: Record<string, number> = {}
    for (const e of items){
      byType[e.type_id || 'N/A'] = (byType[e.type_id || 'N/A'] || 0) + 1
      byOwner[e.owner_id || 'N/A'] = (byOwner[e.owner_id || 'N/A'] || 0) + 1
      byLocation[e.location || 'N/A'] = (byLocation[e.location || 'N/A'] || 0) + 1
    }
    // Timeseries (by day)
    const ts: Record<string, number> = {}
    for (const e of items){
      const d = new Date(e.start_at); const key = d.toISOString().slice(0,10)
      ts[key] = (ts[key] || 0) + 1
    }

    return { total: items.length, byType, byOwner, byLocation, timeseries: ts }
  }

  async exportCsv(filters: Filters){
    const data = await this.build(filters)
    const lines = ['metric,key,value']
    for (const [k,v] of Object.entries(data.byType)) lines.push(`byType,${k},${v}`)
    for (const [k,v] of Object.entries(data.byOwner)) lines.push(`byOwner,${k},${v}`)
    for (const [k,v] of Object.entries(data.byLocation)) lines.push(`byLocation,${k},${v}`)
    for (const [k,v] of Object.entries(data.timeseries)) lines.push(`timeseries,${k},${v}`)
    return lines.join('\n')
  }

  async notify(row: SavedReport, data: any){
    const txt = `Reporte "${row.name}"\nTotal: ${data.total}\nPor tipo: ${JSON.stringify(data.byType)}\nPor owner: ${JSON.stringify(data.byOwner)}\nPor loc: ${JSON.stringify(data.byLocation)}`
    const chans = row.channels || []
    for (const ch of chans){
      if (ch === 'EMAIL' && row.recipients?.email?.length){
        for (const to of row.recipients.email) await this.outbox.enqueue({ channel:'EMAIL', to, subject: `Reporte: ${row.name}`, message: txt, dedupe_key: `report:${row.id}:${to}:${row.last_run_at || ''}` })
      }
      if (ch === 'TELEGRAM' && row.recipients?.telegram?.length){
        for (const to of row.recipients.telegram) await this.outbox.enqueue({ channel:'TELEGRAM', to, message: txt, dedupe_key: `report:${row.id}:${to}:${row.last_run_at || ''}` })
      }
      if (ch === 'DISCORD' && row.recipients?.discord?.length){
        for (const to of row.recipients.discord) await this.outbox.enqueue({ channel:'DISCORD', to, message: txt, dedupe_key: `report:${row.id}:${to}:${row.last_run_at || ''}` })
      }
      if (ch === 'WHATSAPP' && row.recipients?.whatsapp?.length){
        for (const to of row.recipients.whatsapp) await this.outbox.enqueue({ channel:'WHATSAPP', to, message: txt, dedupe_key: `report:${row.id}:${to}:${row.last_run_at || ''}` })
      }
    }
  }

  private nextRun(from: Date, freq: string){
    const base = new Date(from.getTime())
    if (freq === 'DAILY') base.setDate(base.getDate()+1)
    else if (freq === 'WEEKLY') base.setDate(base.getDate()+7)
    else if (freq === 'MONTHLY') base.setMonth(base.getMonth()+1)
    else base.setDate(base.getDate()+1)
    return base
  }

  async processDue(now = new Date()){
    const rows = await this.repo.createQueryBuilder('r')
      .where("(r.next_run_at IS NOT NULL AND r.next_run_at <= :now)", { now })
      .orderBy('r.next_run_at','ASC')
      .limit(20).getMany()
    for (const r of rows){
      const data = await this.build(r.filters || {})
      await this.notify(r, data)
      r.last_run_at = now
      r.next_run_at = this.nextRun(now, r.frequency || 'DAILY')
      await this.repo.save(r)
    }
    return { processed: rows.length }
  }
}
