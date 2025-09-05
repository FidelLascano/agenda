
import { Controller, Get, Query, UseGuards } from '@nestjs/common'
import { InjectRepository } from '@nestjs/typeorm'
import { Repository } from 'typeorm'
import { AuditLog } from './audit.entity'
import { Roles } from '../auth/roles.decorator'
import { RolesGuard } from '../auth/roles.guard'
import { JwtOptionalGuard } from '../auth/jwt-optional.guard'

@Controller('admin/audit')
@UseGuards(JwtOptionalGuard, RolesGuard)
@Roles('ADMIN')
export class AuditController {
  constructor(@InjectRepository(AuditLog) private repo: Repository<AuditLog>){}

  @Get()
  async list(@Query('entity') entity?: string, @Query('entity_id') entity_id?: string){
    const qb = this.repo.createQueryBuilder('a').orderBy('a.created_at','DESC').limit(200)
    if (entity) qb.andWhere('a.entity = :e', { e: entity })
    if (entity_id) qb.andWhere('a.entity_id = :id', { id: entity_id })
    return await qb.getMany()
  }
}
