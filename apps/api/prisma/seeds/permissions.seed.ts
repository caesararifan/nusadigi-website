import type { Prisma } from '../../src/generated/prisma/client.js';

// ==================================================
// PERMISSION DEFINITIONS
// ==================================================

export const PERMISSIONS = [
  // Ticket & Helpdesk
  {
    code: 'ticket:create',
    name: 'Buat laporan',
    module: 'ticket',
  },
  {
    code: 'ticket:read:own',
    name: 'Lihat tiket sendiri',
    module: 'ticket',
  },
  {
    code: 'ticket:read:assigned',
    name: 'Lihat tiket ditugaskan',
    module: 'ticket',
  },
  {
    code: 'ticket:read:all',
    name: 'Lihat semua tiket',
    module: 'ticket',
  },
  {
    code: 'ticket:status',
    name: 'Ubah status Kanban',
    module: 'ticket',
  },
  {
    code: 'ticket:assign',
    name: 'Tugaskan PIC IT',
    module: 'ticket',
  },
  {
    code: 'ticket:priority',
    name: 'Tentukan prioritas',
    module: 'ticket',
  },
  {
    code: 'ticket:reply',
    name: 'Balas tiket',
    module: 'ticket',
  },
  {
    code: 'ticket:close:own',
    name: 'Konfirmasi selesai sendiri',
    module: 'ticket',
  },

  // Maintenance
  {
    code: 'maintenance:read',
    name: 'Lihat pengumuman',
    module: 'maintenance',
  },
  {
    code: 'maintenance:create',
    name: 'Buat draft maintenance',
    module: 'maintenance',
  },
  {
    code: 'maintenance:update',
    name: 'Kelola lifecycle maintenance',
    module: 'maintenance',
  },
  {
    code: 'maintenance:approve',
    name: 'Setujui publikasi maintenance',
    module: 'maintenance',
  },

  // Notification
  {
    code: 'notification:read',
    name: 'Lihat antrean notifikasi',
    module: 'notification',
  },
  {
    code: 'notification:authorize',
    name: 'Otorisasi simulasi WhatsApp',
    module: 'notification',
  },

  // Contact Management
  {
    code: 'contact:read',
    name: 'Lihat kontak penerima',
    module: 'contact',
  },
  {
    code: 'contact:manage',
    name: 'Kelola & import kontak',
    module: 'contact',
  },

  // Message Templates
  {
    code: 'template:read',
    name: 'Lihat template pesan',
    module: 'template',
  },
  {
    code: 'template:manage',
    name: 'Kelola template pesan',
    module: 'template',
  },

  // Broadcast Campaign
  {
    code: 'blast:read',
    name: 'Lihat kampanye blast',
    module: 'blast',
  },
  {
    code: 'blast:prepare',
    name: 'Siapkan target & ajukan blast',
    module: 'blast',
  },
  {
    code: 'blast:approve',
    name: 'Setujui blast',
    module: 'blast',
  },
  {
    code: 'blast:dispatch',
    name: 'Jalankan simulasi blast',
    module: 'blast',
  },

  // Project Management
  {
    code: 'project:read',
    name: 'Lihat katalog proyek',
    module: 'project',
  },
  {
    code: 'project:manage:all',
    name: 'Kelola seluruh proyek',
    module: 'project',
  },
  {
    code: 'project:manage:assigned',
    name: 'Edit proyek ditugaskan',
    module: 'project',
  },

  // Documentation
  {
    code: 'documentation:read',
    name: 'Lihat panduan publikasi',
    module: 'documentation',
  },
  {
    code: 'documentation:read:internal',
    name: 'Lihat dokumentasi internal',
    module: 'documentation',
  },
  {
    code: 'documentation:write',
    name: 'Buat/edit dokumen',
    module: 'documentation',
  },
  {
    code: 'documentation:publish',
    name: 'Publikasi dokumen',
    module: 'documentation',
  },

  // Dashboard
  {
    code: 'dashboard:operations',
    name: 'Dashboard operasional',
    module: 'dashboard',
  },

  // User Management
  {
    code: 'user:manage',
    name: 'Kelola akun',
    module: 'user',
  },

  // Role Management
  {
    code: 'role:manage',
    name: 'Kelola permission role',
    module: 'role',
  },

  // Integration
  {
    code: 'integration:manage',
    name: 'Konfigurasi integrasi demo',
    module: 'integration',
  },

  // Audit
  {
    code: 'audit:read',
    name: 'Lihat audit log',
    module: 'audit',
  },
] as const;

// ==================================================
// PERMISSION TYPES
// ==================================================

export type PermissionCode = (typeof PERMISSIONS)[number]['code'];

export const ALL_PERMISSION_CODES: readonly PermissionCode[] = PERMISSIONS.map(
  (permission) => permission.code,
);

// ==================================================
// PERMISSION SEEDER
// ==================================================

export async function seedPermissions(
  tx: Prisma.TransactionClient,
): Promise<void> {
  for (const permission of PERMISSIONS) {
    await tx.permission.upsert({
      where: {
        code: permission.code,
      },
      update: {
        name: permission.name,
        module: permission.module,
      },
      create: {
        code: permission.code,
        name: permission.name,
        module: permission.module,
      },
    });
  }
}
