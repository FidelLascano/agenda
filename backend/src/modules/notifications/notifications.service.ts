
import { Injectable } from '@nestjs/common'
import { OutboxService } from './outbox.service'

@Injectable()
export class NotificationsService {
  constructor(private outbox: OutboxService) {}

  async notifyUserCustom(user:any, subject:string|undefined, text:string){
    const jobs: any[] = []
    if (user.allow_email && user.email) jobs.push(this.outbox.enqueue({ channel:'EMAIL', to: user.email, subject, message: text, dedupe_key: `email:${user.email}:${subject}:${text}` }))
    if (user.allow_telegram && user.telegram_id) jobs.push(this.outbox.enqueue({ channel:'TELEGRAM', to: user.telegram_id, message: text, dedupe_key: `tg:${user.telegram_id}:${text}` }))
    if (user.allow_discord && user.discord_webhook_url) jobs.push(this.outbox.enqueue({ channel:'DISCORD', to: user.discord_webhook_url, message: text, dedupe_key: `discord:${user.discord_webhook_url}:${text}` }))
    if (user.allow_whatsapp && user.whatsapp_number) jobs.push(this.outbox.enqueue({ channel:'WHATSAPP', to: user.whatsapp_number, message: text, dedupe_key: `wa:${user.whatsapp_number}:${text}` }))
    await Promise.all(jobs)
    return { ok: true, enqueued: jobs.length }
  }
}
