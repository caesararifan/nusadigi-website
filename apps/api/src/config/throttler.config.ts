import { minutes, type ThrottlerModuleOptions } from '@nestjs/throttler';

export const ThrottlerConfig: ThrottlerModuleOptions = {
  throttlers: [
    {
      name: 'default',
      ttl: minutes(1),
      limit: 100,
    },
  ],

  errorMessage: 'Too many requests. Please try again later.',
};
