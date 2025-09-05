
import nodemailer from 'nodemailer'
import { SecretsService } from '../../secrets/secrets.service'

export class EmailSmtpAdapter {
  constructor(private secrets: SecretsService){}
  async send(to: string, subject: string|undefined, text: string){
    const host = await this.secrets.get('SMTP_HOST'); const port = Number(await this.secrets.get('SMTP_PORT','587'))
    const user = await this.secrets.get('SMTP_USER'); const pass = await this.secrets.get('SMTP_PASS')
    const from = await this.secrets.get('SMTP_FROM','no-reply@agenda.local')
    const secure = (await this.secrets.get('SMTP_SECURE','false')) === 'true'
    const transporter = nodemailer.createTransport({ host, port, secure, auth: user? { user, pass } : undefined })
    await transporter.sendMail({ from, to, subject: subject || 'Notificación', text })
  }
}
