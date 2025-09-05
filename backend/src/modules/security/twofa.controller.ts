
import { Body, Controller, ForbiddenException, Get, Post, Req, UseGuards } from '@nestjs/common'
import { authenticator } from 'otplib'
import * as QRCode from 'qrcode'
import { decrypt, encrypt } from './crypto.util'
import jwt from 'jsonwebtoken'
import { DataSource } from 'typeorm'
import { Request } from 'express'

@Controller('auth/2fa')
export class TwoFAController {
  constructor(private ds: DataSource){}

  private async userById(id: string){
    return await this.ds.getRepository('users' as any).findOne({ where: { id } }) as any
  }
  private async saveUser(u: any){ return await this.ds.getRepository('users' as any).save(u) }

  @Post('setup')
  async setup(@Req() req: Request){
    const user = (req as any).user || { id: 'self' } // en prod, se asume JWT guard ya estableció req.user
    const u = await this.userById(user.id)
    const secret = authenticator.generateSecret()
    const service = 'AgendaAcadémica'
    const label = `${u?.email || 'user'}@${service}`
    const otpauth = authenticator.keyuri(label, service, secret)
    const qr = await QRCode.toDataURL(otpauth)
    u.twofa_secret = encrypt(secret)
    await this.saveUser(u)
    return { otpauth, qr }
  }

  @Post('enable')
  async enable(@Req() req: Request, @Body() body: any){
    const user = (req as any).user || { id: 'self' }
    const u = await this.userById(user.id)
    if (!u?.twofa_secret) throw new ForbiddenException('setup required')
    const secret = decrypt(u.twofa_secret)
    const valid = authenticator.verify({ token: String(body?.code||''), secret })
    if (!valid) throw new ForbiddenException('invalid code')
    u.twofa_enabled = true
    await this.saveUser(u)
    return { enabled: true }
  }

  @Post('verify')
  async verify(@Req() req: Request, @Body() body: any){
    const user = (req as any).user || { id: 'self' }
    const u = await this.userById(user.id)
    if (!u?.twofa_secret || !u?.twofa_enabled) throw new ForbiddenException('2FA not enabled')
    const secret = decrypt(u.twofa_secret)
    const valid = authenticator.verify({ token: String(body?.code||''), secret })
    if (!valid) throw new ForbiddenException('invalid code')
    const ttlMin = Number(process.env.TWOFA_TOKEN_TTL_MIN || '15')
    const token = jwt.sign({ sub: u.id, role: u.role, email: u.email, mfa: true }, process.env.JWT_SECRET_PRIMARY || 'change', { expiresIn: `${ttlMin}m` })
    return { access_token: token, expires_in: ttlMin * 60 }
  }
}
