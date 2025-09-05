
import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus } from '@nestjs/common'

@Catch()
export class ApiErrorFilter implements ExceptionFilter {
  catch(exception: any, host: ArgumentsHost) {
    const ctx = host.switchToHttp()
    const res = ctx.getResponse()
    const req = ctx.getRequest()
    const status = exception instanceof HttpException ? exception.getStatus() : HttpStatus.INTERNAL_SERVER_ERROR
    const payload: any = {
      code: exception?.name || 'Error',
      message: exception?.message || 'Unexpected error',
      path: req?.url,
    }
    if (exception?.response?.message) payload.details = exception.response.message
    res.status(status).json(payload)
  }
}
