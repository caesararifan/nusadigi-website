import type { Prisma } from '../../src/generated/prisma/client.js';

// ==================================================
// TICKET CATEGORY DEFINITIONS
// ==================================================

export const TICKET_CATEGORIES = [
  {
    code: 'APPLICATION_ERROR',
    name: 'Error aplikasi',
    description:
      'Kesalahan fungsi, bug, atau fitur aplikasi yang tidak berjalan.',
  },
  {
    code: 'ACCOUNT_ACCESS',
    name: 'Akun dan akses',
    description: 'Kendala login, password, akun, dan hak akses pengguna.',
  },
  {
    code: 'DATA_ISSUE',
    name: 'Kendala data',
    description: 'Data tidak sesuai, tidak muncul, atau gagal diproses.',
  },
  {
    code: 'PERFORMANCE',
    name: 'Performa sistem',
    description: 'Aplikasi lambat, timeout, atau penurunan performa sistem.',
  },
  {
    code: 'NETWORK_CONNECTIVITY',
    name: 'Jaringan dan konektivitas',
    description: 'Kendala koneksi internet, jaringan lokal, dan akses server.',
  },
  {
    code: 'HARDWARE',
    name: 'Perangkat keras',
    description: 'Kendala komputer, printer, dan perangkat pendukung lainnya.',
  },
  {
    code: 'FEATURE_REQUEST',
    name: 'Permintaan pengembangan',
    description:
      'Usulan fitur baru atau pengembangan sistem yang sudah tersedia.',
  },
  {
    code: 'TECHNICAL_ASSISTANCE',
    name: 'Bantuan teknis',
    description:
      'Permintaan bantuan penggunaan aplikasi atau layanan teknologi.',
  },
  {
    code: 'SECURITY_INCIDENT',
    name: 'Insiden keamanan',
    description:
      'Dugaan akses tidak sah, kebocoran data, atau gangguan keamanan.',
  },
  {
    code: 'OTHER',
    name: 'Kendala lainnya',
    description: 'Kendala yang belum termasuk dalam kategori yang tersedia.',
  },
] as const;

// ==================================================
// TICKET CATEGORY TYPES
// ==================================================

export type TicketCategoryCode = (typeof TICKET_CATEGORIES)[number]['code'];

// ==================================================
// TICKET CATEGORY SEEDER
// ==================================================

export async function seedTicketCategories(
  tx: Prisma.TransactionClient,
): Promise<void> {
  for (const category of TICKET_CATEGORIES) {
    await tx.ticketCategory.upsert({
      where: {
        code: category.code,
      },
      update: {},
      create: category,
    });
  }
}
