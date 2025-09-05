
import { Body, Controller, Get, Post, Query, Res, UseGuards } from '@nestjs/common'
import { ReportsService } from './reports.service'
import { JwtAuthGuard } from '../auth/jwt-auth.guard'
import { RolesGuard } from '../auth/roles.guard'
import { Roles } from '../auth/roles.decorator'
import { CurrentUser } from '../auth/current-user.decorator'

@Controller('admin/reports')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN','DOCENTE')
export class ReportsController {
  constructor(private reports: ReportsService){}

  @Post()
  async create(@CurrentUser() u:any, @Body() b:any){
    return this.reports.create(u?.id || 'owner', b.name, b.filters||{}, b.channels||[], b.recipients||{}, b.frequency||'DAILY', b.time_of_day, b.timezone)
  }

  @Get()
  async list(@CurrentUser() u:any){
    return this.reports.list(u?.id || 'owner')
  }

  @Get('run')
  async run(@Query('id') id: string){
    return this.reports.runNow(id)
  }

  @Get('export.csv')
  async exportCsv(@Res() res:any, @Query('from') from?: string, @Query('to') to?: string, @Query('type_id') type_id?: string, @Query('owner_id') owner_id?: string, @Query('location') location?: string){
    const csv = await this.reports.exportCsv({ from, to, type_id, owner_id, location })
    res.setHeader('Content-Type','text/csv; charset=utf-8')
    res.setHeader('Content-Disposition', `attachment; filename="advanced_metrics.csv"`)
    res.send(csv)
  }
}
