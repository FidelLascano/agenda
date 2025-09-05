
import { Controller, Get, Post, Param, Body, UseGuards, Req, Res } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { EventsService } from './events.service';
import { CreateEventDto } from './dto';

@Controller('api/v1/events')
@UseGuards(AuthGuard('jwt'))
export class EventsController {
  constructor(private svc: EventsService) {}

  @Get()
  list() { return this.svc.listPaginated(); }

  @Get(':id')
  get(@Param('id') id: string) { return this.svc.get(id); }

  @Post()
  create(@Req() req: any, @Body() dto: CreateEventDto) {
    return this.svc.create(req.user.userId, dto);
  }

  @Post(':id/register')
  register(@Param('id') id: string, @Req() req: any) {
    return this.svc.register(id, req.user.userId);
  }

  @Post(':id/cancel')
  cancel(@Param('id') id: string, @Req() req: any) {
    return this.svc.cancel(id, req.user.userId);
  }

  @Post(':id/notify')
  async notify(@Req() req: any, @Param('id') id: string, @Body() body: { user_ids?: string[], registrants?: boolean, message?: string, subject?: string }) {
    return this.svc.notifyUsers(id, req.user.userId, body);
  }

  @Get(':id/registrations.csv')
  async exportCsv(@Param('id') id: string, @Res() res: any) {
    const csv = await this.svc.exportRegistrationsCsv(id);
    res.setHeader('Content-Type','text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="registrations_${id}.csv"`);
    res.send(csv);
  }

  @Get(':id/registrations.xlsx')
  async exportXlsx(@Param('id') id: string, @Res() res: any) {
    const buf = await this.svc.exportRegistrationsXlsx(id);
    res.setHeader('Content-Type','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="registrations_${id}.xlsx"`);
    res.send(buf);
  }

  @Get(':id/counters')
  counters(@Param('id') id: string) {
    return this.svc.counters(id);
  }
}
