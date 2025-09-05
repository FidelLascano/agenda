
import { Injectable, OnModuleInit } from '@nestjs/common'
import { Registry, collectDefaultMetrics, Histogram, Counter, Gauge } from 'prom-client'
import { QueueService } from '../queues/queue.service'

@Injectable()
export class MetricsService implements OnModuleInit {
  registry = new Registry()
  httpHistogram: Histogram<string>
  httpCounter: Counter<string>
  queueWaiting: Gauge<string>
  queueActive: Gauge<string>
  queueDelayed: Gauge<string>
  queueFailed: Gauge<string>
  queueCompleted: Gauge<string>

  constructor(private queues: QueueService){}

  onModuleInit() {
    collectDefaultMetrics({ register: this.registry })

    this.httpHistogram = new Histogram({
      name: 'http_request_duration_seconds',
      help: 'HTTP request duration (s)',
      labelNames: ['method','route','status_code'],
      buckets: [0.025,0.05,0.1,0.25,0.5,1,2,5]
    })
    this.registry.registerMetric(this.httpHistogram)

    this.httpCounter = new Counter({
      name: 'http_requests_total',
      help: 'HTTP requests total',
      labelNames: ['method','route','status_code']
    })
    this.registry.registerMetric(this.httpCounter)

    const makeGauge = (name:string, help:string)=>{
      const g = new Gauge({ name, help, labelNames: ['queue'] })
      this.registry.registerMetric(g)
      return g
    }
    this.queueWaiting = makeGauge('queue_jobs_waiting', 'Jobs waiting in queue')
    this.queueActive = makeGauge('queue_jobs_active', 'Jobs being processed')
    this.queueDelayed = makeGauge('queue_jobs_delayed', 'Jobs delayed')
    this.queueFailed = makeGauge('queue_jobs_failed', 'Jobs failed')
    this.queueCompleted = makeGauge('queue_jobs_completed', 'Jobs completed (total)')

    // background sampler
    setInterval(()=> this.sampleQueues().catch(()=>{}), 10_000).unref()
  }

  async sampleQueues(){
    // Known queues from QueueService
    const q = this.queues.getQueues()
    for (const [name, queue] of Object.entries(q)){
      try{
        const counts = await queue.getJobCounts('waiting','active','delayed','failed','completed')
        this.queueWaiting.set({ queue: name }, counts.waiting||0)
        this.queueActive.set({ queue: name }, counts.active||0)
        this.queueDelayed.set({ queue: name }, counts.delayed||0)
        this.queueFailed.set({ queue: name }, counts.failed||0)
        this.queueCompleted.set({ queue: name }, counts.completed||0)
      }catch{}
    }
  }

  observeHttp(method: string, route: string, status: number, seconds: number){
    const lbl = { method, route, status_code: String(status) }
    this.httpHistogram.observe(lbl, seconds)
    this.httpCounter.inc(lbl, 1)
  }

  async render(): Promise<string>{
    return await this.registry.metrics()
  }
}
