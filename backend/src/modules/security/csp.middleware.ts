
import { Injectable, NestMiddleware } from '@nestjs/common'
import { randomBytes } from 'crypto'
import { Request, Response, NextFunction } from 'express'

@Injectable()
export class CspPerRequestMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    const nonce = randomBytes(16).toString('base64')
    ;(res.locals as any).cspNonce = nonce

    const reportOnly = String(process.env.CSP_REPORT_ONLY || 'true') === 'true'
    const apiOrigin = process.env.CSP_CONNECT_SRC || "'self'"
    const sentryIngest = process.env.CSP_SENTRY_SRC || "https://*.sentry.io"

    const directives = [
      "default-src 'self'",
      "base-uri 'self'",
      "object-src 'none'",
      "frame-ancestors 'none'",
      "img-src 'self' data: blob:",
      "script-src 'self' 'report-sample'",
      `style-src 'self' 'nonce-${nonce}'`,
      `connect-src 'self' ${apiOrigin} ${sentryIngest}`,
      "font-src 'self' data:",
      "form-action 'self'",
      "manifest-src 'self'",
      "frame-src 'none'",
      "report-uri /csp/report"
    ].join('; ')

    res.setHeader(reportOnly ? 'Content-Security-Policy-Report-Only' : 'Content-Security-Policy', directives)
    next()
  }
}
