
import { NotificationsService } from './notifications.service'
import { HttpService } from '@nestjs/axios'

describe('NotificationsService — canales', () => {
  function makeSvc(){
    const repo = { save: jest.fn(), create: (x:any)=>x }
    const svc = new NotificationsService({} as HttpService, repo as any)
    return { svc, repo }
  }

  const userBase = {
    id: 'u1', name: 'Ana', email: 'ana@test.local',
    allow_email: true, allow_telegram: true, allow_discord: true, allow_whatsapp: true,
    telegram_id: '123', discord_webhook_url: 'https://discordapp.com/api/webhooks/xxx', whatsapp_number: '+593999999999'
  }

  it('envía por Email', async () => {
    const { svc, repo } = makeSvc()
    const spy = jest.spyOn(svc as any, 'sendEmail').mockResolvedValue(undefined as any)
    await (svc as any).notifyUserCustom(userBase, 'Asunto', 'Hola')
    expect(spy).toHaveBeenCalledWith(userBase.email, 'Asunto', 'Hola')
    expect(repo.save).toHaveBeenCalled()
  })

  it('envía por Telegram', async () => {
    const { svc } = makeSvc()
    const spy = jest.spyOn(svc as any, 'sendTelegram').mockResolvedValue(undefined as any)
    await (svc as any).notifyUserCustom(userBase, 'Asunto', 'Hola')
    expect(spy).toHaveBeenCalledWith('123', 'Hola')
  })

  it('envía por Discord', async () => {
    const { svc } = makeSvc()
    const spy = jest.spyOn(svc as any, 'sendDiscord').mockResolvedValue(undefined as any)
    await (svc as any).notifyUserCustom(userBase, 'Asunto', 'Hola')
    expect(spy).toHaveBeenCalledWith(userBase.discord_webhook_url, 'Hola')
  })

  it('envía por WhatsApp', async () => {
    const { svc } = makeSvc()
    const spy = jest.spyOn(svc as any, 'sendWhatsApp').mockResolvedValue(undefined as any)
    await (svc as any).notifyUserCustom(userBase, 'Asunto', 'Hola')
    expect(spy).toHaveBeenCalledWith(userBase.whatsapp_number, 'Hola')
  })
})
