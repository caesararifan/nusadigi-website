import { NestFactory } from '@nestjs/core';
import helmet from 'helmet';
import { AppModule } from './app.module.js';
import { env } from './config/env.config.js';
import { WinstonConfig } from './config/logger.config.js';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter.js';
import { ResponseInterceptor } from './common/interceptors/response.interceptor.js';
import { requestContextMiddleware } from './common/middleware/request-context.middleware.js';
import { setupSwagger } from './config/swagger.config.js';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule, {
    logger: WinstonConfig,
  });

  app.use(requestContextMiddleware);
  app.use(helmet());
  app.setGlobalPrefix('api/v1');
  app.useGlobalFilters(new AllExceptionsFilter());
  app.useGlobalInterceptors(new ResponseInterceptor());
  app.enableShutdownHooks();

  setupSwagger(app);

  await app.listen(env.PORT);
}

await bootstrap();
