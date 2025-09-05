
import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common'
import { DataSource } from 'typeorm'

function parseRoles(): string[] {
  const s = process.env.TWOFA_ENFORCE_FOR_ROLES || 'ADMIN,DOCENTE'
  return s.split(',').map(x=>x.trim().toUpperCase()).filter(Boolean)
}

@Injectable()
export class MfaEnforcedGuard implements CanActivate {
  constructor(private ds: DataSource){}
  async canActivate(ctx: ExecutionContext): Promise<boolean> {
    const req: any = ctx.switchToHttp().getRequest()
    const user = req.user
    if (!user) return true
    const roles = parseRoles()
    if (!roles.includes(String(user.role||'').toUpperCase())) return true
    // consulta si el usuario tiene 2FA habilitado
    const u = await this.ds.getRepository('users' as any).findOne({ where: { id: user.sub || user.id } }) as any
    if (!u?.twofa_enabled) return true
    // requiere claim mfa=true
    return Boolean(user.mfa === true)
  }
}
