import { Controller, Get } from '@nestjs/common';

import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { SkipThrottle } from '@nestjs/throttler';

import {
  ApiSuccessEnvelope,
  ApiErrorEnvelope,
} from '../../common/decorators/api-response.decorator.js';

import { HealthResponseDto } from './dto/health-response.dto.js';
import { HealthService } from './health.service.js';

@ApiTags('Health')
@SkipThrottle()
@Controller('health')
export class HealthController {
  constructor(private readonly healthService: HealthService) {}

  @Get()
  @ApiOperation({
    summary: 'Check API health',
    description:
      'Returns the current API status, service identity, timestamp, and uptime.',
  })
  @ApiSuccessEnvelope(HealthResponseDto, 200, 'API is running successfully')
  @ApiErrorEnvelope(
    500,
    'INTERNAL_SERVER_ERROR',
    'An unexpected error occurred',
    'Unexpected internal server error',
  )
  check(): HealthResponseDto {
    return this.healthService.check();
  }
}
