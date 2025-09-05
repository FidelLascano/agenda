
import { CanActivate, ExecutionContext, Injectable, UnauthorizedException, Reflector } from '@nestjs/common'
import jwt from 'jsonwebtoken'
import { IS_PUBLIC_KEY } from './public.decorator'

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(private reflector: Reflector){}
  canActivate(context: ExecutionContext): boolean {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [context.getHandler(), context.getClass()])
    if (isPublic) return true

    const req = context.switchToHttp().getRequest()
    const auth = req.headers['authorization'] as string | undefined
    if (!auth || !auth.startsWith('Bearer ')) throw new UnauthorizedException('missing bearer token')
    const token = auth.slice(7)
    try {
      const secret = process.env.JWT_SECRET_PRIMARY || 'testsecret'
      const payload = jwt.verify(token, secret) as any
      req.user = { id: payload.sub, role: payload.role, email: payload.email }
      return true
    } catch (e:any) {
      throw new UnauthorizedException('invalid token')
    }
  }
}
