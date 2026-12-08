import { Injectable } from '@nestjs/common';

import type { HealthResponseDto } from './dto/health-response.dto.js';

@Injectable()
export class HealthService {
  check(): HealthResponseDto {
    return {
      status: 'ok',
      service: 'nusadigi-api',
      timestamp: new Date().toISOString(),
      uptime: Math.floor(process.uptime()),
    };
  }
}
