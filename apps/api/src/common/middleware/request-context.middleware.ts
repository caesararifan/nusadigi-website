import { randomUUID } from 'node:crypto';
import { performance } from 'node:perf_hooks';

import { Logger } from '@nestjs/common';

import type { NextFunction, Response } from 'express';

import type { RequestWithContext } from '../types/request-context.type.js';

const logger = new Logger('HttpRequest');

export function requestContextMiddleware(
  request: RequestWithContext,
  response: Response,
  next: NextFunction,
): void {
  const requestId = randomUUID();
  const startedAt = performance.now();

  request.requestId = requestId;

  response.setHeader('X-Request-ID', requestId);

  response.once('finish', () => {
    const durationMs = Math.round(performance.now() - startedAt);

    const metadata = {
      message: 'HTTP request completed',
      requestId,
      method: request.method,
      statusCode: response.statusCode,
      durationMs,
    };

    if (response.statusCode >= 500) {
      logger.error(metadata);
      return;
    }

    if (response.statusCode >= 400) {
      logger.warn(metadata);
      return;
    }

    logger.log(metadata);
  });

  response.once('close', () => {
    if (response.writableFinished) {
      return;
    }

    logger.warn({
      message: 'HTTP request interrupted',
      requestId,
      method: request.method,
      durationMs: Math.round(performance.now() - startedAt),
    });
  });

  next();
}
