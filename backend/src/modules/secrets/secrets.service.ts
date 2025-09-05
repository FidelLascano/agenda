
import { Injectable, Logger } from '@nestjs/common'
import axios from 'axios'

@Injectable()
export class SecretsService {
  private log = new Logger(SecretsService.name)
  async get(key: string, fallback?: string): Promise<string|undefined> {
    if (process.env.VAULT_ENABLED === 'true') {
      try {
        const addr = process.env.VAULT_ADDR!
        const token = process.env.VAULT_TOKEN!
        const path = process.env.VAULT_KV_PATH || 'secret/data/agenda'
        const url = `${addr}/v1/${path}`
        const res = await axios.get(url, { headers: { 'X-Vault-Token': token } })
        const data = res.data?.data?.data || {}
        return data[key] ?? process.env[key] ?? fallback
      } catch (e:any) {
        this.log.error('Vault error, fallback to env: ' + e.message)
        return process.env[key] ?? fallback
      }
    }
    return process.env[key] ?? fallback
  }
}
