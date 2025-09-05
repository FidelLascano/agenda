
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';
import * as argon2 from 'argon2';

@Injectable()
export class AuthService {
  constructor(private users: UsersService, private jwt: JwtService) {}

  async validate(email: string, password: string) {
    const user = await this.users.findByEmail(email);
    if (!user) throw new UnauthorizedException();
    const ok = await argon2.verify(user.passwordHash, password);
    if (!ok) throw new UnauthorizedException();
    return user;
  }

  async login(email: string, password: string) {
    const user = await this.validate(email, password);
    const payload = { sub: user.id, email: user.email };
    const token = await this.jwt.signAsync(payload, { secret: process.env.JWT_SECRET || 'dev' });
    return { access_token: token };
  }
}
