
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EventEntity } from '../../schemas/event.entity';
import { RegistrationEntity } from '../../schemas/registration.entity';
import { User } from '../../schemas/user.entity';
import { EventType } from '../../schemas/event-type.entity';
import { EventsService } from './events.service';
import { EventsController } from './events.controller';

@Module({
  imports: [TypeOrmModule.forFeature([EventEntity, RegistrationEntity, User, EventType])],
  providers: [EventsService],
  controllers: [EventsController],
})
export class EventsModule {}
