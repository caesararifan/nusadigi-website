export const roleList = [
  "Super Admin",
  "IT Manager",
  "IT Support",
  "Engineer",
  "Karyawan",
  "Mitra",
] as const;
export type Role = (typeof roleList)[number];
export const roleDescriptions: Record<Role, string> = {
  "Super Admin": "Akun, role, permission, integrasi, dan seluruh operasional.",
  "IT Manager":
    "Pengawasan operasional, persetujuan maintenance, publikasi, dan proyek.",
  "IT Support":
    "Triase kendala, prioritas, distribusi tiket, dan bantuan pengguna.",
  Engineer:
    "Penanganan tiket dan proyek yang ditugaskan, serta dokumentasi teknis.",
  Karyawan: "Pelaporan dan pemantauan tiket milik sendiri.",
  Mitra:
    "Akun opsional untuk pelaporan; penerima WhatsApp tidak wajib memiliki akun.",
};
export const permissionGroups = [
  {
    label: "Tiket & helpdesk",
    items: [
      ["ticket:create", "Buat laporan"],
      ["ticket:read:own", "Lihat tiket sendiri"],
      ["ticket:read:assigned", "Lihat tiket ditugaskan"],
      ["ticket:read:all", "Lihat semua tiket"],
      ["ticket:status", "Ubah status Kanban"],
      ["ticket:assign", "Tugaskan engineer"],
      ["ticket:priority", "Tentukan prioritas"],
      ["ticket:reply", "Balas tiket"],
      ["ticket:close:own", "Konfirmasi selesai sendiri"],
    ],
  },
  {
    label: "Maintenance & komunikasi",
    items: [
      ["maintenance:read", "Lihat pengumuman"],
      ["maintenance:create", "Buat draft maintenance"],
      ["maintenance:update", "Kelola lifecycle maintenance"],
      ["maintenance:approve", "Setujui publikasi maintenance"],
      ["notification:read", "Lihat antrean notifikasi"],
      ["notification:authorize", "Otorisasi simulasi WhatsApp"],
    ],
  },
  {
    label: "Communication Center",
    items: [
      ["contact:read", "Lihat kontak penerima"],
      ["contact:manage", "Kelola & import kontak"],
      ["template:read", "Lihat template pesan"],
      ["template:manage", "Kelola template pesan"],
      ["blast:read", "Lihat kampanye blast"],
      ["blast:prepare", "Siapkan target & ajukan blast"],
      ["blast:approve", "Setujui blast"],
      ["blast:dispatch", "Jalankan simulasi blast"],
    ],
  },
  {
    label: "Proyek & dokumentasi",
    items: [
      ["project:read", "Lihat katalog proyek"],
      ["project:manage:all", "Kelola seluruh proyek"],
      ["project:manage:assigned", "Edit proyek ditugaskan"],
      ["documentation:read", "Lihat panduan publikasi"],
      ["documentation:read:internal", "Lihat dokumentasi internal"],
      ["documentation:write", "Buat/edit dokumen"],
      ["documentation:publish", "Publikasi dokumen"],
    ],
  },
  {
    label: "Administrasi",
    items: [
      ["dashboard:operations", "Dashboard operasional"],
      ["user:manage", "Kelola akun"],
      ["role:manage", "Kelola permission role"],
      ["integration:manage", "Konfigurasi integrasi demo"],
      ["audit:read", "Lihat audit log"],
    ],
  },
] as const;
export type Permission = (typeof permissionGroups)[number]["items"][number][0];
export type PermissionMatrix = Record<Role, Permission[]>;
export const allPermissions = permissionGroups.flatMap((g) =>
  g.items.map((i) => i[0]),
);
const base: Permission[] = [
  "ticket:create",
  "ticket:read:own",
  "ticket:reply",
  "ticket:close:own",
  "maintenance:read",
  "project:read",
  "documentation:read",
];
const operations: Permission[] = [
  "ticket:read:all",
  "ticket:status",
  "ticket:assign",
  "ticket:priority",
  "maintenance:create",
  "maintenance:update",
  "documentation:read:internal",
  "documentation:write",
  "dashboard:operations",
  "notification:read",
  "contact:read",
  "contact:manage",
  "template:read",
  "blast:read",
  "blast:prepare",
];
export const initialPermissions: PermissionMatrix = {
  "Super Admin": [...allPermissions],
  "IT Manager": [
    ...base,
    ...operations,
    "maintenance:approve",
    "notification:authorize",
    "project:manage:all",
    "documentation:publish",
    "audit:read",
    "template:manage",
    "blast:approve",
    "blast:dispatch",
  ],
  "IT Support": [...base, ...operations],
  Engineer: [
    ...base,
    "ticket:read:assigned",
    "ticket:status",
    "maintenance:create",
    "maintenance:update",
    "project:manage:assigned",
    "documentation:read:internal",
    "documentation:write",
    "dashboard:operations",
  ],
  Karyawan: [...base],
  Mitra: [...base],
};
export const defaultAccounts: Record<Role, string> = {
  "Super Admin": "USR-DEMO-004",
  "IT Manager": "USR-DEMO-005",
  "IT Support": "USR-DEMO-006",
  Engineer: "USR-DEMO-003",
  Karyawan: "USR-DEMO-001",
  Mitra: "USR-DEMO-002",
};
export function has(matrix: PermissionMatrix, role: Role, p: Permission) {
  return matrix[role].includes(p);
}
export function maintenanceTransitions(
  status: import("./model").MaintenanceStatus,
  canUpdate: boolean,
  canApprove: boolean,
): import("./model").MaintenanceStatus[] {
  if (status === "Menunggu persetujuan")
    return [
      status,
      ...(canUpdate || canApprove ? ["Draft" as const] : []),
      ...(canApprove ? ["Terjadwal" as const] : []),
    ];
  if (!canUpdate) return [status];
  const sequence = [
    "Draft",
    "Menunggu persetujuan",
    "Terjadwal",
    "Sedang berlangsung",
    "Verifikasi layanan",
    "Selesai",
  ] as const;
  const i = sequence.indexOf(status);
  return i >= 0 && i < sequence.length - 1
    ? [status, sequence[i + 1]]
    : [status];
}
