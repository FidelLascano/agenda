
import { Controller, Get, Req, Res } from '@nestjs/common'
import { join } from 'path'
import { readFileSync, existsSync } from 'fs'

@Controller()
export class FrontendController {
  @Get(['/', '/app', '/app/*'])
  serveApp(@Req() req:any, @Res() res:any){
    // Sirve index.html inyectando el nonce en el placeholder __CSP_NONCE__
    const file = join(process.cwd(), 'frontend', 'dist', 'index.html')
    if (!existsSync(file)) return res.status(404).send('Frontend not built')
    const html = readFileSync(file, 'utf-8').replace('__CSP_NONCE__', res.locals?.cspNonce || '')
    res.setHeader('Content-Type','text/html; charset=utf-8')
    res.send(html)
  }
}
