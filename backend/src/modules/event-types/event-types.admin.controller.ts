
import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { EventType } from '../../schemas/event-type.entity';
import { JwtAuthGuard } from '../util/jwt.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { IsOptional, IsString, Length } from 'class-validator';

class ETCreateDto { @IsString() @Length(2, 120) name: string }
class ETUpdateDto { @IsOptional() @IsString() @Length(2, 120) name?: string }

@Controller('admin/event-types')
@UseGuards(JwtAuthGuard, RolesGuard)
export class EventTypesAdminController {
  constructor(@InjectRepository(EventType) private repo: Repository<EventType>) {}

  @Get()
  @Roles('ADMIN')
  async list(){ return (await this.repo.find({ order: { name: 'ASC' } })).map(t => ({ id: (t as any).id, name: (t as any).name })) }

  @Post()
  @Roles('ADMIN')
  async create(@Body() dto: ETCreateDto){ const e = await this.repo.save(this.repo.create({ name: dto.name } as any)); return { id: (e as any).id, name: (e as any).name } }

  @Patch(':id')
  @Roles('ADMIN')
  async update(@Param('id') id:string, @Body() dto: ETUpdateDto){ await this.repo.update(id, { name: dto.name } as any); const e = await this.repo.findOne({ where: { id } }); return { id: (e as any).id, name: (e as any).name } }

  @Delete(':id')
  @Roles('ADMIN')
  async remove(@Param('id') id:string){ await this.repo.delete(id); return { ok: true } }
}
