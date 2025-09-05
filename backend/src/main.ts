
import { NestFactory } from '@nestjs/core';
import { AppModule } from './modules/app.module';
import helmet from 'helmet';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule, { logger: ['log','warn','error','debug'] });
  app.enableCors({ origin: process.env.CORS_ORIGIN?.split(',') || [/^http:\/\/localhost:\d+$/], credentials: true });
  app.use(helmet({ contentSecurityPolicy: false }));
  const port = Number(process.env.PORT || 4000);
  await app.listen(port);
  // eslint-disable-next-line no-console
  console.log(`[API] http://localhost:${port}`);
}
bootstrap();
