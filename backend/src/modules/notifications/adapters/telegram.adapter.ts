
import axios from 'axios'
import { SecretsService } from '../../secrets/secrets.service'

export class TelegramAdapter {
  constructor(private secrets: SecretsService){}
  async send(chatId: string, text: string){
    const botToken = await this.secrets.get('TELEGRAM_BOT_TOKEN')
    const url = `https://api.telegram.org/bot${botToken}/sendMessage`
    await axios.post(url, { chat_id: chatId, text })
  }
}
