
import { Controller, Get, Query, Req, UseGuards, ForbiddenException } from '@nestjs/common';
import { JwtAuthGuard } from '../util/jwt.guard';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Notification } from '../../schemas/notification.entity';

@Controller('notifications')
@UseGuards(JwtAuthGuard)
export class NotificationsLogController {
  constructor(@InjectRepository(Notification) private repo: Repository<Notification>) {}

  @Get()
  async list(@Req() req: any, @Query('mine') mine?: string, @Query('limit') limitQ?: string, @Query('user_id') user_id?: string) {
    const limit = Math.min(200, Math.max(1, Number(limitQ || 50)));
    const qb = this.repo.createQueryBuilder('n').orderBy('n.created_at', 'DESC').take(limit);
    if (mine === '1' || mine === 'true') {
      qb.where('n.user_id = :uid', { uid: req.user.userId });
    } else if (user_id) {
      // permite consultar por user_id si eres ADMIN
      if (req.user.role !== 'ADMIN') throw new ForbiddenException('Solo ADMIN puede ver logs de otros usuarios');
      qb.where('n.user_id = :uid', { uid: user_id });
    } else {
      // por defecto devolvemos solo del propio usuario
      qb.where('n.user_id = :uid', { uid: req.user.userId });
    }
    const items = await qb.getMany();
    return items.map(it => ({
      id: (it as any).id,
      channel: (it as any).channel,
      template: (it as any).template,
      subject: (it as any).subject,
      text: (it as any).text,
      status: (it as any).status,
      created_at: (it as any).created_at,
    }));
  }
}
