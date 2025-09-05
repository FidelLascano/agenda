
import axios from 'axios'
import { SecretsService } from '../../secrets/secrets.service'

export class WhatsAppAdapter {
  constructor(private secrets: SecretsService){}
  async send(number: string, text: string){
    const provider = (await this.secrets.get('WHATSAPP_PROVIDER','twilio')) as 'twilio'|'meta'
    if (provider === 'twilio') {
      const account = await this.secrets.get('TWILIO_ACCOUNT_SID')
      const token = await this.secrets.get('TWILIO_AUTH_TOKEN')
      const from = await this.secrets.get('TWILIO_WHATSAPP_FROM')
      const url = `https://api.twilio.com/2010-04-01/Accounts/${account}/Messages.json`
      const params = new URLSearchParams({ From: `whatsapp:${from}`, To: `whatsapp:${number}`, Body: text })
      await axios.post(url, params, { auth: { username: account as string, password: token as string } })
      return
    }
    // Meta Cloud API
    const apiToken = await this.secrets.get('META_WA_TOKEN')
    const phoneId = await this.secrets.get('META_WA_PHONE_ID')
    const url = `https://graph.facebook.com/v17.0/${phoneId}/messages`
    await axios.post(url, { messaging_product: 'whatsapp', to: number, type: 'text', text: { body: text }}, { headers: { Authorization: `Bearer ${apiToken}` } })
  }
}
