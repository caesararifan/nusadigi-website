import {
  Catch,
  HttpException,
  HttpStatus,
  Logger,
  type ArgumentsHost,
  type ExceptionFilter,
} from '@nestjs/common';

import type { Response } from 'express';

import {
  ApplicationError,
  ApplicationErrorKind,
} from '../errors/application.error.js';

import type {
  ApiErrorResponse,
  ApiValidationError,
} from '../types/api-response.type.js';

import type { RequestWithContext } from '../types/request-context.type.js';

interface ExceptionDetails {
  readonly code: string;
  readonly message: string;
  readonly errors?: readonly ApiValidationError[];
}

const APPLICATION_ERROR_STATUS: Readonly<
  Record<ApplicationErrorKind, HttpStatus>
> = {
  [ApplicationErrorKind.VALIDATION]: HttpStatus.BAD_REQUEST,

  [ApplicationErrorKind.UNAUTHENTICATED]: HttpStatus.UNAUTHORIZED,

  [ApplicationErrorKind.FORBIDDEN]: HttpStatus.FORBIDDEN,

  [ApplicationErrorKind.NOT_FOUND]: HttpStatus.NOT_FOUND,

  [ApplicationErrorKind.CONFLICT]: HttpStatus.CONFLICT,

  [ApplicationErrorKind.BUSINESS_RULE]: HttpStatus.UNPROCESSABLE_ENTITY,
};

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const context = host.switchToHttp();

    const request = context.getRequest<RequestWithContext>();
    const response = context.getResponse<Response>();

    const statusCode = this.getStatusCode(exception);

    const details = this.getExceptionDetails(exception, statusCode);

    const body: ApiErrorResponse = {
      success: false,
      statusCode,
      code: details.code,
      message: details.message,

      ...(details.errors ? { errors: details.errors } : {}),

      ...(request.requestId ? { requestId: request.requestId } : {}),

      path: request.originalUrl.split('?')[0] ?? request.path,
      timestamp: new Date().toISOString(),
    };

    if (statusCode >= Number(HttpStatus.INTERNAL_SERVER_ERROR)) {
      this.logException(exception, request, statusCode);
    }

    if (response.headersSent) {
      return;
    }

    response.status(statusCode).json(body);
  }

  private getStatusCode(exception: unknown): number {
    if (exception instanceof ApplicationError) {
      return APPLICATION_ERROR_STATUS[exception.kind];
    }

    if (exception instanceof HttpException) {
      return exception.getStatus();
    }

    return HttpStatus.INTERNAL_SERVER_ERROR;
  }

  private getExceptionDetails(
    exception: unknown,
    statusCode: number,
  ): ExceptionDetails {
    const defaultCode = HttpStatus[statusCode] ?? 'HTTP_ERROR';

    // Never expose internal server error details.
    if (statusCode >= Number(HttpStatus.INTERNAL_SERVER_ERROR)) {
      return {
        code: defaultCode,
        message: 'An unexpected error occurred',
      };
    }

    // Preserve application and domain-specific errors.
    if (exception instanceof ApplicationError) {
      return {
        code: exception.code,
        message: exception.message,
      };
    }

    // Prevent query string exposure in generic 404 responses.
    if (statusCode === Number(HttpStatus.NOT_FOUND)) {
      return {
        code: 'NOT_FOUND',
        message: 'Resource not found',
      };
    }

    // Handle unexpected non-HTTP exceptions.
    if (!(exception instanceof HttpException)) {
      return {
        code: 'INTERNAL_SERVER_ERROR',
        message: 'An unexpected error occurred',
      };
    }

    const payload = exception.getResponse();

    // Handle string-based HTTP exceptions.
    if (typeof payload === 'string') {
      return {
        code: defaultCode,
        message: payload,
      };
    }

    // Handle unsupported exception payloads.
    if (!this.isRecord(payload)) {
      return {
        code: defaultCode,
        message: 'Request failed',
      };
    }

    // Validate custom error codes.
    const code =
      typeof payload.code === 'string' &&
      /^[A-Z][A-Z0-9_]{0,99}$/.test(payload.code)
        ? payload.code
        : defaultCode;

    const message = payload.message;

    // Handle standard NestJS validation messages.
    if (Array.isArray(message)) {
      const errors = message
        .filter((item): item is string => typeof item === 'string')
        .map((item) => ({
          message: item,
        }));

      return {
        code: 'VALIDATION_ERROR',
        message: 'Request validation failed',
        errors,
      };
    }

    // Preserve structured validation errors.
    const errors = this.getValidationErrors(payload.errors);

    return {
      code,
      message: typeof message === 'string' ? message : 'Request failed',

      ...(errors.length > 0 ? { errors } : {}),
    };
  }

  private getValidationErrors(value: unknown): ApiValidationError[] {
    if (!Array.isArray(value)) {
      return [];
    }

    const errors: ApiValidationError[] = [];

    for (const item of value) {
      if (!this.isRecord(item)) {
        continue;
      }

      if (typeof item.message !== 'string') {
        continue;
      }

      errors.push({
        ...(typeof item.field === 'string' ? { field: item.field } : {}),

        message: item.message,
      });
    }

    return errors;
  }

  private isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
  }

  private logException(
    exception: unknown,
    request: RequestWithContext,
    statusCode: number,
  ): void {
    const exceptionName =
      exception instanceof Error ? exception.name : 'UnknownError';

    this.logger.error({
      message: 'Unhandled HTTP exception',
      requestId: request.requestId ?? 'unavailable',
      method: request.method,
      statusCode,
      exceptionName,
    });
  }
}
