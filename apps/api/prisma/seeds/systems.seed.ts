import type { Prisma } from '../../src/generated/prisma/client.js';

// ==================================================
// SYSTEM DEFINITIONS
// ==================================================

export const SYSTEMS = [
  {
    code: 'NUSADIGI_PORTAL',
    name: 'Portal NusaDigi',
    description:
      'Portal pelaporan, layanan teknologi, dan dokumentasi NusaDigi.',
  },
  {
    code: 'INTERNAL_APPLICATION',
    name: 'Aplikasi internal',
    description:
      'Aplikasi internal yang digunakan dalam operasional perusahaan.',
  },
  {
    code: 'IT_INFRASTRUCTURE',
    name: 'Infrastruktur TI',
    description:
      'Jaringan, server, perangkat, dan infrastruktur teknologi informasi.',
  },
  {
    code: 'OTHER',
    name: 'Sistem lainnya',
    description: 'Sistem teknologi yang belum terdaftar dalam master data.',
  },
] as const;

// ==================================================
// SYSTEM TYPES
// ==================================================

export type SystemCode = (typeof SYSTEMS)[number]['code'];

// ==================================================
// SYSTEM SEEDER
// ==================================================

export async function seedSystems(tx: Prisma.TransactionClient): Promise<void> {
  for (const system of SYSTEMS) {
    await tx.system.upsert({
      where: {
        code: system.code,
      },
      update: {},
      create: system,
    });
  }
}
