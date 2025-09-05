
import { Body, Controller, Get, Patch, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../util/jwt.guard';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../../schemas/user.entity';

class PrefsDto {
  allow_email?: boolean;
  allow_telegram?: boolean;
  allow_whatsapp?: boolean;
  allow_discord?: boolean;
  email?: string;
  telegram_id?: string;
  whatsapp_number?: string;
  discord_webhook_url?: string;
}

@Controller('me/notifications')
@UseGuards(JwtAuthGuard)
export class MyNotificationPrefsController {
  constructor(@InjectRepository(User) private users: Repository<User>) {}

  @Get()
  async get(@Req() req: any) {
    const u = await this.users.findOne({ where: { id: req.user.userId } });
    return {
      email: (u as any).email,
      telegram_id: (u as any).telegram_id,
      whatsapp_number: (u as any).whatsapp_number,
      discord_webhook_url: (u as any).discord_webhook_url,
      allow_email: (u as any).allow_email,
      allow_telegram: (u as any).allow_telegram,
      allow_whatsapp: (u as any).allow_whatsapp,
      allow_discord: (u as any).allow_discord,
    };
    }

  @Patch()
  async update(@Req() req: any, @Body() dto: PrefsDto) {
    await this.users.update(req.user.userId, dto as any);
    const u = await this.users.findOne({ where: { id: req.user.userId } });
    return { ok: true, prefs: {
      email: (u as any).email,
      telegram_id: (u as any).telegram_id,
      whatsapp_number: (u as any).whatsapp_number,
      discord_webhook_url: (u as any).discord_webhook_url,
      allow_email: (u as any).allow_email,
      allow_telegram: (u as any).allow_telegram,
      allow_whatsapp: (u as any).allow_whatsapp,
      allow_discord: (u as any).allow_discord,
    }};
  }
}
