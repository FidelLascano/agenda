
import { QueueService } from '../modules/queues/queue.service'

describe('QueueService', ()=>{
  it('creates queues with prefix', ()=>{
    process.env.REDIS_URL = 'redis://localhost:6379'
    process.env.QUEUE_PREFIX = 'agenda-test'
    const qs = new QueueService()
    expect(qs.outbox().name).toBe('outbox')
    expect(qs.holds().name).toBe('holds_sweep')
  })
})
