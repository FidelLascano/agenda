
import { CanActivate, ExecutionContext, Injectable, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const roles = this.reflector.get<string[]>('roles', context.getHandler()) || [];
    if (roles.length === 0) return true;
    const req = context.switchToHttp().getRequest();
    const user = req.user;
    // Simplificada: admitir si hay usuario (real: chequear roles desde DB)
    if (!user) throw new ForbiddenException();
    return true;
  }
}
