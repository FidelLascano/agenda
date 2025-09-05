
import { OutboxService } from './outbox.service'
import { OutboxEntity } from './outbox.entity'

describe('OutboxService — lógica', () => {
  function makeSvc(){
    const rows: any[] = []
    const repo = {
      findOne: async ({ where: { dedupe_key } }: any) => rows.find(r=>r.dedupe_key===dedupe_key),
      create: (x:any)=>x,
      save: async (x:any)=>{ if (!x.id) x.id = String(rows.length+1); const idx = rows.findIndex(r=>r.id===x.id); if (idx>=0) rows[idx]=x; else rows.push(x); return x },
      createQueryBuilder: (_:any)=>({ where(){ return this }, orderBy(){ return this }, limit(){ return this }, getMany: async()=>rows.filter(r=>['QUEUED','RETRY'].includes(r.status)) })
    } as any
    const sec = { get: async (k:string)=>undefined } as any
    const svc = new OutboxService(repo, sec)
    // patch adapters to avoid network
    ;(svc as any).email = { send: async()=>{} }
    ;(svc as any).telegram = { send: async()=>{} }
    ;(svc as any).discord = { send: async()=>{} }
    ;(svc as any).whatsapp = { send: async()=>{} }
    return { svc, rows }
  }

  it('idempotencia por dedupe_key', async () => {
    const { svc, rows } = makeSvc()
    await svc.enqueue({ channel:'EMAIL', to:'a@b.c', subject:'Hi', message:'X', dedupe_key:'k1' })
    await svc.enqueue({ channel:'EMAIL', to:'a@b.c', subject:'Hi', message:'X', dedupe_key:'k1' })
    expect(rows.length).toBe(1)
  })

  it('backoff y transiciones de estado', async () => {
    const { svc, rows } = makeSvc()
    // force failure once
    ;(svc as any).email = { send: async()=>{ throw new Error('smtp down') } }
    await svc.enqueue({ channel:'EMAIL', to:'x@y.z', subject:'Hi', message:'Hello' })
    await svc.processDue()
    expect(rows[0].status).toBe('RETRY')
    const firstNext = rows[0].next_attempt_at
    // now succeed
    ;(svc as any).email = { send: async()=>{} }
    await svc.processDue(new Date(firstNext))
    expect(rows[0].status).toBe('SENT')
  })
})
