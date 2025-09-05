
import axios from 'axios'
export class DiscordAdapter {
  async send(webhookUrl: string, text: string){
    await axios.post(webhookUrl, { content: text })
  }
}
