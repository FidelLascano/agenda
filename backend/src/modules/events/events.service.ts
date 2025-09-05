
import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { EventEntity } from '../../schemas/event.entity';
import { RegistrationEntity } from '../../schemas/registration.entity';
import { User } from '../../schemas/user.entity';
import { EventType } from '../../schemas/event-type.entity';
import { CreateEventDto } from './dto';

@Injectable()
export class EventsService {
  constructor(
    @InjectRepository(EventEntity) private events: Repository<EventEntity>,
    @InjectRepository(RegistrationEntity) private regs: Repository<RegistrationEntity>,
    @InjectRepository(User) private users: Repository<User>,
    @InjectRepository(EventType) private types: Repository<EventType>,
  ) {}

  async listPaginated() {
    return this.events.find({ where: { deletedAt: null } as any, order: { startsAt: 'ASC' } });
  }

  async get(id: string) {
    const ev = await this.events.findOne({ where: { id } });
    if (!ev) throw new NotFoundException('Event not found');
    return ev;
  }

  async create(ownerId: string, dto: CreateEventDto) {
    const owner = await this.users.findOne({ where: { id: ownerId } });
    if (!owner) throw new BadRequestException('Owner not found');
    let type: EventType | null = null;
    if (dto.typeId) {
      type = await this.types.findOne({ where: { id: dto.typeId } }) as any;
    }
    const ev = this.events.create({
      title: dto.title,
      description: dto.description,
      owner,
      type: type ?? undefined,
      location: dto.location,
      isAllDay: dto.isAllDay ?? false,
      startsAt: new Date(dto.startsAt),
      endsAt: new Date(dto.endsAt),
      capacity: dto.capacity,
    });
    const saved = await this.events.save(ev);
    return saved;
  }

  async softDelete(id: string) {
    await this.events.update({ id }, { deletedAt: new Date() as any });
    return { ok: true };
  }

  async register(eventId: string, userId: string) {
    const event = await this.get(eventId);
    const user = await this.users.findOne({ where: { id: userId } });
    if (!user) throw new BadRequestException('User not found');
    const existing = await this.regs.findOne({ where: { event: { id: eventId } as any, user: { id: userId } as any } as any });
    if (existing) return existing;
    const reg = this.regs.create({ event, user, status: 'CONFIRMED' });
    return this.regs.save(reg);
  }

  async cancel(eventId: string, userId: string) {
    const existing = await this.regs.findOne({ where: { event: { id: eventId } as any, user: { id: userId } as any } as any });
    if (!existing) throw new NotFoundException('Registration not found');
    existing.status = 'CANCELLED';
    return this.regs.save(existing);
  }

  async counters(eventId: string) {
    const total = await this.regs.count({ where: { event: { id: eventId } as any } as any });
    const confirmed = await this.regs.count({ where: { event: { id: eventId } as any, status: 'CONFIRMED' } as any });
    const cancelled = await this.regs.count({ where: { event: { id: eventId } as any, status: 'CANCELLED' } as any });
    return { total, confirmed, cancelled };
  }

  async exportRegistrationsCsv(eventId: string) {
    const regs = await this.regs.find({ where: { event: { id: eventId } as any } as any, relations: { user: true, event: true } });
    const rows = [['user_id','email','status','created_at']].concat(
      regs.map(r => [r.user?.id, r.user?.email, r.status, r.createdAt.toISOString()])
    );
    const csv = rows.map(r => r.map(v => String(v ?? '')).join(',')).join('\n');
    return csv;
  }

  async exportRegistrationsXlsx(eventId: string) {
    // Para simplificar: devolver CSV como Buffer (Excel abre CSV)
    const csv = await this.exportRegistrationsCsv(eventId);
    return Buffer.from(csv, 'utf-8');
  }

  async notifyUsers(eventId: string, _actorId: string, body: { user_ids?: string[], registrants?: boolean, message?: string, subject?: string }) {
    // Mock de notificación: devuelve payload que sería encolado a outbox
    const targetRegs = body.registrants ? await this.regs.find({ where: { event: { id: eventId } as any } as any, relations: { user: true } }) : [];
    const targets = new Set<string>([...(body.user_ids ?? []), ...targetRegs.map(r => r.user?.id).filter(Boolean) as string[]]);
    return { enqueued: Array.from(targets), subject: body.subject ?? 'Aviso', message: body.message ?? '' };
  }
}
