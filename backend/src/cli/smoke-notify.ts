
import 'reflect-metadata'
import { NestFactory } from '@nestjs/core'
import { AppModule } from '../modules/app.module'
import { OutboxService } from '../modules/notifications/outbox.service'

async function main(){
  const app = await NestFactory.createApplicationContext(AppModule, { logger: ['log','error','warn'] })
  const outbox = app.get(OutboxService)

  const email = process.env.SMOKE_EMAIL
  const tg = process.env.SMOKE_TELEGRAM_TO
  const disc = process.env.SMOKE_DISCORD_WEBHOOK
  const wa = process.env.SMOKE_WHATSAPP_TO

  const msg = `SMOKE TEST @ ${new Date().toISOString()}`
  const tasks: Promise<any>[] = []

  if (email){ tasks.push(outbox.enqueue({ channel:'EMAIL', to: email, subject: 'Smoke Email', message: msg, dedupe_key: `smoke:email:${email}` })) }
  if (tg){ tasks.push(outbox.enqueue({ channel:'TELEGRAM', to: tg, message: msg, dedupe_key: `smoke:tg:${tg}` })) }
  if (disc){ tasks.push(outbox.enqueue({ channel:'DISCORD', to: disc, message: msg, dedupe_key: `smoke:disc:${disc}` })) }
  if (wa){ tasks.push(outbox.enqueue({ channel:'WHATSAPP', to: wa, message: msg, dedupe_key: `smoke:wa:${wa}` })) }

  if (tasks.length===0){
    console.log('No hay destinatarios SMOKE configurados. Define SMOKE_EMAIL/SMOKE_TELEGRAM_TO/SMOKE_DISCORD_WEBHOOK/SMOKE_WHATSAPP_TO')
  } else {
    await Promise.all(tasks)
    console.log('Smokes encolados. Revisa métricas / outbox.')
  }
  await app.close()
}

main().catch(e => { console.error(e); process.exit(1) })
