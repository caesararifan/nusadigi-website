import 'dotenv/config';
import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z
    .enum(['development', 'test', 'production'])
    .default('development'),

  PORT: z.coerce.number().int().min(1).max(65535).default(4000),

  DATABASE_URL: z
    .string()
    .min(1)
    .refine(
      (value) => {
        try {
          const url = new URL(value);

          return (
            ['postgresql:', 'postgres:'].includes(url.protocol) &&
            Boolean(url.hostname)
          );
        } catch {
          return false;
        }
      },
      {
        message: 'DATABASE_URL must be a valid PostgreSQL URL',
      },
    ),
});

const result = envSchema.safeParse(process.env);

if (!result.success) {
  const errors = result.error.issues
    .map((issue) => `- ${issue.path.join('.')}: ${issue.message}`)
    .join('\n');

  throw new Error(`Invalid environment configuration:\n${errors}`);
}

export type EnvConfig = z.infer<typeof envSchema>;

export const env: Readonly<EnvConfig> = Object.freeze(result.data);
