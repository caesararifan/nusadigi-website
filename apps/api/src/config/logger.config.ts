import { WinstonModule, utilities as nestWinstonUtilities } from 'nest-winston';

import { format, transports } from 'winston';

import { env } from './env.config.js';

const isProduction = env.NODE_ENV === 'production';
const isTest = env.NODE_ENV === 'test';

export const WinstonConfig = WinstonModule.createLogger({
  level: isProduction ? 'info' : 'debug',

  silent: isTest,

  defaultMeta: {
    service: 'nusadigi-api',
    environment: env.NODE_ENV,
  },

  transports: [
    new transports.Console({
      stderrLevels: ['error'],

      format: isProduction
        ? format.combine(format.timestamp(), format.json())
        : format.combine(
            format.timestamp(),
            format.ms(),

            nestWinstonUtilities.format.nestLike('NusaDigi', {
              colors: true,
              prettyPrint: true,
            }),
          ),
    }),
  ],
});
