
import { Injectable, Logger } from '@nestjs/common'
import { InjectRepository } from '@nestjs/typeorm'
import { Repository } from 'typeorm'
import { AuditLog } from './audit.entity'

@Injectable()
export class AuditService {
  private log = new Logger(AuditService.name)
  constructor(@InjectRepository(AuditLog) private repo: Repository<AuditLog>){}

  async write(entry: Partial<AuditLog>){
    try {
      const row = this.repo.create(entry)
      return await this.repo.save(row)
    } catch (e:any) {
      this.log.error('Audit write failed: ' + e.message)
    }
  }
}
