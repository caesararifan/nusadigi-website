import { ApiProperty } from '@nestjs/swagger';

export class HealthResponseDto {
  @ApiProperty({
    type: String,
    enum: ['ok'],
    example: 'ok',
    description: 'Current API status',
  })
  readonly status!: 'ok';

  @ApiProperty({
    type: String,
    example: 'nusadigi-api',
    description: 'Application service identity',
  })
  readonly service!: string;

  @ApiProperty({
    type: String,
    format: 'date-time',
    example: '2026-12-08T06:02:40.788Z',
    description: 'Current server timestamp',
  })
  readonly timestamp!: string;

  @ApiProperty({
    type: 'integer',
    minimum: 0,
    example: 120,
    description: 'Application uptime in seconds',
  })
  readonly uptime!: number;
}
