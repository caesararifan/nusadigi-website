import type { INestApplication } from '@nestjs/common';

import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

import { env } from './env.config.js';

export function setupSwagger(app: INestApplication): void {
  if (env.NODE_ENV !== 'development') {
    return;
  }

  const config = new DocumentBuilder()
    .setTitle('NusaDigi REST API')
    .setDescription('REST API documentation for NusaDigi Digital Platform.')
    .setVersion('1.0')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description: 'Enter your access token',
      },
      'access-token',
    )
    .build();

  const documentFactory = () => SwaggerModule.createDocument(app, config);

  SwaggerModule.setup('api/docs', app, documentFactory, {
    customSiteTitle: 'NusaDigi API Documentation',

    jsonDocumentUrl: 'api/docs-json',

    raw: ['json'],

    swaggerOptions: {
      persistAuthorization: false,
      displayRequestDuration: true,
      docExpansion: 'list',
      filter: true,
      tagsSorter: 'alpha',
      operationsSorter: 'alpha',
    },
  });
}
