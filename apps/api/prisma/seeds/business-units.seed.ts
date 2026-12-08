import type { Prisma } from '../../src/generated/prisma/client.js';

// ==================================================
// BUSINESS UNIT DEFINITIONS
// ==================================================

export const BUSINESS_UNITS = [
  {
    code: 'NUSADIGI',
    name: 'NusaDigi',
    description: 'Technology & Digital Engineering',
  },
  {
    code: 'NUSAFEED',
    name: 'NusaFeed',
  },
] as const;

// ==================================================
// BUSINESS UNIT TYPES
// ==================================================

export type BusinessUnitCode = (typeof BUSINESS_UNITS)[number]['code'];

// ==================================================
// BUSINESS UNIT SEEDER
// ==================================================

export async function seedBusinessUnits(
  tx: Prisma.TransactionClient,
): Promise<void> {
  for (const businessUnit of BUSINESS_UNITS) {
    await tx.businessUnit.upsert({
      where: {
        code: businessUnit.code,
      },
      update: {},
      create: businessUnit,
    });
  }
}
