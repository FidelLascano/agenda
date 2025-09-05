
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { EventType } from '../../schemas/event-type.entity';

@Injectable()
export class EventTypesService {
  constructor(@InjectRepository(EventType) private repo: Repository<EventType>) {}
  list() { return this.repo.find({ where: { deletedAt: null } as any }); }
}
