
import { Body, Controller, Get, Put, Req } from '@nestjs/common'
import { DataSource } from 'typeorm'
import type { Request } from 'express'

@Controller('me/preferences')
export class UserPreferencesController {
  constructor(private ds: DataSource){}

  private repo(){ return this.ds.getRepository('users' as any) }

  @Get()
  async get(@Req() req: Request){
    const id = (req as any).user?.sub || (req as any).user?.id
    const u = await this.repo().findOne({ where: { id } }) as any
    return { locale: u?.locale || process.env.DEFAULT_LOCALE || 'es', timezone: u?.timezone || process.env.DEFAULT_TIMEZONE || 'UTC' }
  }

  @Put()
  async put(@Req() req: Request, @Body() body: any){
    const id = (req as any).user?.sub || (req as any).user?.id
    const u = await this.repo().findOne({ where: { id } }) as any
    const next = { ...(u||{}), id, locale: String(body?.locale||'es'), timezone: String(body?.timezone||'UTC') }
    await this.repo().save(next as any)
    return { ok: true }
  }
}
