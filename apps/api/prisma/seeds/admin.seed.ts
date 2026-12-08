import { argon2id, hash } from 'argon2';
import { z } from 'zod';

import type { Prisma } from '../../src/generated/prisma/client.js';

import { ROLE_CODES } from './roles.seed.js';

// ==================================================
// ADMIN ENVIRONMENT VALIDATION
// ==================================================

const adminEnvSchema = z.object({
  SEED_ADMIN_NAME: z.string().trim().min(1).max(150),

  SEED_ADMIN_USERNAME: z
    .string()
    .trim()
    .toLowerCase()
    .min(3)
    .max(50)
    .regex(/^[a-z0-9._-]+$/),

  SEED_ADMIN_EMAIL: z.string().trim().toLowerCase().email().max(254),

  SEED_ADMIN_PASSWORD: z.string().min(16).max(128),
});

// ==================================================
// INITIAL ADMIN SEEDER
// ==================================================

export async function seedAdmin(tx: Prisma.TransactionClient): Promise<void> {
  const role = await tx.role.findUniqueOrThrow({
    where: {
      code: ROLE_CODES.IT_ADMIN,
    },
    select: {
      id: true,
    },
  });

  // Preserve existing administrator accounts.
  const existingAdmin = await tx.user.findFirst({
    where: {
      roleId: role.id,
      isActive: true,
    },
    select: {
      id: true,
    },
  });

  if (existingAdmin) {
    return;
  }

  // Do not silently replace a deactivated administrator.
  const inactiveAdmin = await tx.user.findFirst({
    where: {
      roleId: role.id,
      isActive: false,
    },
    select: {
      id: true,
    },
  });

  if (inactiveAdmin) {
    throw new Error(
      'An inactive IT Admin exists. Manual account recovery is required.',
    );
  }

  const result = adminEnvSchema.safeParse(process.env);

  if (!result.success) {
    const fields = result.error.issues
      .map((issue) => issue.path.join('.'))
      .join(', ');

    throw new Error(`Invalid admin seed configuration: ${fields}`);
  }

  const config = result.data;

  const businessUnit = await tx.businessUnit.findUniqueOrThrow({
    where: {
      code: 'NUSADIGI',
    },
    select: {
      id: true,
      isActive: true,
    },
  });

  if (!businessUnit.isActive) {
    throw new Error('NusaDigi business unit is inactive.');
  }

  const existingUser = await tx.user.findFirst({
    where: {
      OR: [
        {
          username: {
            equals: config.SEED_ADMIN_USERNAME,
            mode: 'insensitive',
          },
        },
        {
          email: {
            equals: config.SEED_ADMIN_EMAIL,
            mode: 'insensitive',
          },
        },
      ],
    },
    select: {
      id: true,
    },
  });

  if (existingUser) {
    throw new Error('Admin username or email is already registered.');
  }

  const passwordHash = await hash(config.SEED_ADMIN_PASSWORD, {
    type: argon2id,
    memoryCost: 65536,
    timeCost: 3,
    parallelism: 1,
    hashLength: 32,
  });

  await tx.user.create({
    data: {
      name: config.SEED_ADMIN_NAME,
      username: config.SEED_ADMIN_USERNAME,
      email: config.SEED_ADMIN_EMAIL,
      passwordHash,
      isActive: true,
      roleId: role.id,
      businessUnitId: businessUnit.id,
    },
  });
}
