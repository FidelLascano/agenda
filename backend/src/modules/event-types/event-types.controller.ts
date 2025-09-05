
import { Controller, Get, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { EventTypesService } from './event-types.service';

@Controller('api/v1/event-types')
@UseGuards(AuthGuard('jwt'))
export class EventTypesController {
  constructor(private svc: EventTypesService) {}

  @Get()
  list() { return this.svc.list(); }
}
