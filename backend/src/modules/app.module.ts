
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ThrottlerModule } from '@nestjs/throttler';
import { JwtModule } from '@nestjs/jwt';
import { UsersModule } from './users/users.module';
import { AuthModule } from './auth/auth.module';
import { EventsModule } from './events/events.module';
import { EventTypesModule } from './event-types/event-types.module';
import { NotificationsModule } from './notifications/notifications.module';
import { MetricsModule } from './metrics/metrics.module';
import { User } from '../schemas/user.entity';
import { EventType } from '../schemas/event-type.entity';
import { EventEntity } from '../schemas/event.entity';
import { RegistrationEntity } from '../schemas/registration.entity';
import { OutboxEntity } from '../schemas/outbox.entity';
import { NotificationEntity } from '../schemas/notification.entity';
import { HoldEntity } from '../schemas/hold.entity';
import { typeOrmConfig } from '../ormconfig';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ThrottlerModule.forRoot([{
      ttl: Number(process.env.RATE_TTL || 60),
      limit: Number(process.env.RATE_LIMIT || 100),
    }]),
    TypeOrmModule.forRootAsync({
      useFactory: async () => (await typeOrmConfig()),
    }),
    TypeOrmModule.forFeature([User, EventType, EventEntity, RegistrationEntity, OutboxEntity, NotificationEntity, HoldEntity]),
    JwtModule.register({}),
    UsersModule,
    AuthModule,
    EventTypesModule,
    EventsModule,
    NotificationsModule,
    MetricsModule,
  ],
})
export class AppModule {}
