import {
  Injectable,
  HttpStatus,
  StreamableFile,
  type CallHandler,
  type ExecutionContext,
  type NestInterceptor,
} from '@nestjs/common';

import type { Request, Response } from 'express';

import { map, type Observable } from 'rxjs';

import type { ApiSuccessResponse } from '../types/api-response.type.js';

@Injectable()
export class ResponseInterceptor<T> implements NestInterceptor<
  T,
  ApiSuccessResponse<T | null> | T
> {
  intercept(
    context: ExecutionContext,
    next: CallHandler<T>,
  ): Observable<ApiSuccessResponse<T | null> | T> {
    const http = context.switchToHttp();

    const request = http.getRequest<Request>();
    const response = http.getResponse<Response>();

    return next.handle().pipe(
      map((data) => {
        const statusCode = response.statusCode;

        if (
          response.headersSent ||
          request.method === 'HEAD' ||
          statusCode === Number(HttpStatus.NO_CONTENT) ||
          statusCode === Number(HttpStatus.NOT_MODIFIED) ||
          data instanceof StreamableFile
        ) {
          return data;
        }

        return {
          success: true,
          statusCode,
          data: data ?? null,
        };
      }),
    );
  }
}
