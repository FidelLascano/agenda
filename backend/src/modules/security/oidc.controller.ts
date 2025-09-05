
import { Controller, Get, Query, Req, Res } from '@nestjs/common'
import { Issuer, generators } from 'openid-client'
import jwt from 'jsonwebtoken'
import { DataSource } from 'typeorm'
import type { Request, Response } from 'express'

@Controller('auth/oidc')
export class OidcController {
  constructor(private ds: DataSource){}

  @Get('login')
  async login(@Res() res: Response){
    if (String(process.env.OIDC_ENABLED||'false') !== 'true') return res.status(400).json({ message: 'OIDC_DISABLED' })
    const issuer = await Issuer.discover(String(process.env.OIDC_ISSUER_URL))
    const client = new issuer.Client({
      client_id: String(process.env.OIDC_CLIENT_ID),
      client_secret: String(process.env.OIDC_CLIENT_SECRET),
      redirect_uris: [String(process.env.OIDC_REDIRECT_URI)],
      response_types: ['code'],
    })
    const state = generators.state()
    const nonce = generators.nonce()
    const url = client.authorizationUrl({
      scope: String(process.env.OIDC_SCOPES || 'openid profile email'),
      state, nonce,
    })
    // En esta implementación simple, devolvemos la URL para que el FE redirija
    return res.json({ url, state, nonce })
  }

  @Get('callback')
  async callback(@Req() req: Request, @Res() res: Response, @Query('code') code: string){
    if (!code) return res.status(400).json({ message: 'missing code' })
    const issuer = await Issuer.discover(String(process.env.OIDC_ISSUER_URL))
    const client = new issuer.Client({
      client_id: String(process.env.OIDC_CLIENT_ID),
      client_secret: String(process.env.OIDC_CLIENT_SECRET),
      redirect_uris: [String(process.env.OIDC_REDIRECT_URI)],
      response_types: ['code'],
    })
    const params = client.callbackParams(req as any)
    const tokenSet = await client.callback(String(process.env.OIDC_REDIRECT_URI), params, {})
    const userinfo: any = await client.userinfo(tokenSet)
    const email = String(userinfo.email || 'unknown@example.com')
    const domain = String(process.env.OIDC_ALLOWED_EMAIL_DOMAIN || '')
    if (domain && !email.endsWith('@'+domain)) return res.status(403).json({ message: 'domain not allowed' })

    const repo = this.ds.getRepository('users' as any)
    let u: any = await repo.findOne({ where: { email } })
    if (!u){
      u = repo.create({ email, role: 'ESTUDIANTE', name: userinfo.name || email })
    }
    await repo.save(u)

    const token = jwt.sign({ sub: u.id, role: u.role, email: u.email }, process.env.JWT_SECRET_PRIMARY || 'change', { expiresIn: '8h' })
    // Entregamos el token en JSON. Alternativa: set-cookie HttpOnly si ya está habilitado en FE
    return res.json({ access_token: token, user: { id: u.id, email: u.email, role: u.role, name: u.name } })
  }
}
