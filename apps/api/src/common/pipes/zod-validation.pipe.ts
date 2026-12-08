import {
  BadRequestException,
  Injectable,
  type PipeTransform,
} from '@nestjs/common';

import { z } from 'zod';

import type { ApiValidationError } from '../types/api-response.type.js';

@Injectable()
export class ZodValidationPipe<
  TSchema extends z.ZodType,
> implements PipeTransform<unknown, Promise<z.output<TSchema>>> {
  constructor(private readonly schema: TSchema) {}

  async transform(value: unknown): Promise<z.output<TSchema>> {
    const result = await this.schema.safeParseAsync(value);

    if (!result.success) {
      const errors: ApiValidationError[] = result.error.issues.map((issue) => ({
        field: issue.path.map((segment) => String(segment)).join('.') || 'root',

        message: issue.message,
      }));

      throw new BadRequestException({
        code: 'VALIDATION_ERROR',
        message: 'Request validation failed',
        errors,
      });
    }

    return result.data;
  }
}
