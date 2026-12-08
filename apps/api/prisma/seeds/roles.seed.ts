import type { Prisma } from '../../src/generated/prisma/client.js';

import {
  ALL_PERMISSION_CODES,
  type PermissionCode,
} from './permissions.seed.js';

// ==================================================
// ROLE TYPES
// ==================================================

export const ROLE_CODES = {
  IT_ADMIN: 'IT_ADMIN',
  IT_STAFF: 'IT_STAFF',
  EMPLOYEE: 'EMPLOYEE',
  PARTNER: 'PARTNER',
} as const;

export type RoleCode = (typeof ROLE_CODES)[keyof typeof ROLE_CODES];

interface RoleDefinition {
  readonly code: RoleCode;
  readonly name: string;
  readonly description: string;
  readonly permissions: readonly PermissionCode[];
}

// ==================================================
// BASE PERMISSIONS
// ==================================================

const BASE_PERMISSIONS = [
  'ticket:create',
  'ticket:read:own',
  'ticket:reply',
  'ticket:close:own',
  'maintenance:read',
  'documentation:read',
] as const satisfies readonly PermissionCode[];

// ==================================================
// OPERATIONAL PERMISSIONS
// ==================================================

const OPERATIONAL_PERMISSIONS = [
  'ticket:read:all',
  'ticket:read:assigned',
  'project:read',
  'project:manage:all',
  'project:manage:assigned',
  'ticket:status',
  'ticket:assign',
  'ticket:priority',
  'maintenance:create',
  'maintenance:update',
  'documentation:read:internal',
  'documentation:write',
  'dashboard:operations',
  'notification:read',
  'contact:read',
  'contact:manage',
  'template:read',
  'blast:read',
  'blast:prepare',
] as const satisfies readonly PermissionCode[];

// ==================================================
// SYSTEM ROLE DEFINITIONS
// ==================================================

const ROLES = [
  {
    code: ROLE_CODES.IT_ADMIN,
    name: 'IT Admin',
    description:
      'Administrasi, persetujuan, pengawasan, dan penanganan teknis.',
    permissions: ALL_PERMISSION_CODES,
  },
  {
    code: ROLE_CODES.IT_STAFF,
    name: 'IT Staff',
    description:
      'Penanganan tiket, pengembangan, pemeliharaan, dan dokumentasi.',
    permissions: [...BASE_PERMISSIONS, ...OPERATIONAL_PERMISSIONS],
  },
  {
    code: ROLE_CODES.EMPLOYEE,
    name: 'Karyawan',
    description: 'Pelaporan dan pemantauan tiket milik sendiri.',
    permissions: BASE_PERMISSIONS,
  },
  {
    code: ROLE_CODES.PARTNER,
    name: 'Mitra',
    description: 'Pelaporan dan pemantauan tiket milik sendiri; akun opsional.',
    permissions: BASE_PERMISSIONS,
  },
] as const satisfies readonly RoleDefinition[];

// ==================================================
// ROLE SEEDER
// ==================================================

export async function seedRoles(tx: Prisma.TransactionClient): Promise<void> {
  for (const role of ROLES) {
    await tx.role.upsert({
      where: {
        code: role.code,
      },

      update: {},

      create: {
        code: role.code,
        name: role.name,
        description: role.description,
        isSystem: true,

        permissions: {
          create: role.permissions.map((code) => ({
            permission: {
              connect: {
                code,
              },
            },
          })),
        },
      },
    });
  }
}
