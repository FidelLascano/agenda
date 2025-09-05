
import { Injectable } from '@nestjs/common'
import { Queue, QueueOptions } from 'bullmq'

function conn(){
  const url = process.env.REDIS_URL || 'redis://localhost:6379'
  const u = new URL(url)
  return { host: u.hostname, port: Number(u.port || 6379), db: Number(u.searchParams.get('db')||0), password: u.password || undefined }
}

@Injectable()
export class QueueService {
  private _outbox?: Queue
  private _holds?: Queue
  private _reports?: Queue
  private opts: QueueOptions

  constructor(){
    this.opts = { connection: conn(), prefix: process.env.QUEUE_PREFIX || 'agenda' }
  }

  outbox(){ return this._outbox ||= new Queue('outbox', this.opts) }
  holds(){ return this._holds ||= new Queue('holds_sweep', this.opts) }
  reports(){ return this._reports ||= new Queue('report_run', this.opts) }
}
