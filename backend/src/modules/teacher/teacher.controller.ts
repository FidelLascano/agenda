
import { Controller, Delete, Get, Param, Post, Req, UseGuards, ForbiddenException } from '@nestjs/common'
import { InjectRepository } from '@nestjs/typeorm'
import { Repository } from 'typeorm'
import { TeacherStudent } from '../../schemas/teacher-student.entity'
import { User } from '../../schemas/user.entity'
import { JwtAuthGuard } from '../util/jwt.guard'
import { Roles } from '../auth/roles.decorator'
import { RolesGuard } from '../auth/roles.guard'

@Controller('teachers')
@UseGuards(JwtAuthGuard, RolesGuard)
export class TeacherController {
  constructor(
    @InjectRepository(TeacherStudent) private links: Repository<TeacherStudent>,
    @InjectRepository(User) private users: Repository<User>,
  ) {}

  private async ensureAccess(req:any, teacherId:string){
    if (req.user.role === 'ADMIN') return true
    if (req.user.role === 'DOCENTE' && req.user.userId === teacherId) return true
    throw new ForbiddenException('No autorizado')
  }

  @Get(':id/students')
  @Roles('ADMIN','DOCENTE')
  async list(@Req() req:any, @Param('id') teacherId:string){
    await this.ensureAccess(req, teacherId)
    const rows = await this.links.createQueryBuilder('ts').leftJoinAndSelect('ts.student','s').where('ts.teacher_id = :t',{t:teacherId}).getMany()
    return rows.map(r => ({ id: (r as any).student.id, name: (r as any).student.name, email: (r as any).student.email }))
  }

  @Post(':id/students/:studentId')
  @Roles('ADMIN','DOCENTE')
  async link(@Req() req:any, @Param('id') teacherId:string, @Param('studentId') studentId:string){
    await this.ensureAccess(req, teacherId)
    const exists = await this.links.findOne({ where: { teacher: { id: teacherId } as any, student: { id: studentId } as any } })
    if (exists) return { ok: true }
    await this.links.save(this.links.create({ teacher: { id: teacherId } as any, student: { id: studentId } as any } as any))
    return { ok: true }
  }

  @Delete(':id/students/:studentId')
  @Roles('ADMIN','DOCENTE')
  async unlink(@Req() req:any, @Param('id') teacherId:string, @Param('studentId') studentId:string){
    await this.ensureAccess(req, teacherId)
    const exists = await this.links.findOne({ where: { teacher: { id: teacherId } as any, student: { id: studentId } as any } })
    if (!exists) return { ok: true }
    await this.links.remove(exists)
    return { ok: true }
  }
}
