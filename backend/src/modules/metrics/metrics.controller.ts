
import { Controller, Get } from '@nestjs/common';

@Controller('api/v1/metrics')
export class MetricsController {
  @Get('health')
  health(){ return { ok: true }; }
}
