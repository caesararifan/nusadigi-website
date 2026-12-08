export const systems = [
  "NusaDigi",
  "Aplikasi internal",
  "Infrastruktur TI",
  "Aplikasi lainnya",
] as const;

export const statuses = [
  "Open",
  "Assigned",
  "In Progress",
  "Waiting for Information",
  "Resolved",
  "Closed",
] as const;
export type TicketStatus = (typeof statuses)[number];
export type Priority = "Belum ditinjau" | "P1" | "P2" | "P3" | "P4" | "P5";
export type Ticket = {
  id: string;
  ownerId: string;
  assigneeId: string;
  title: string;
  system: string;
  category: string;
  impact: string;
  status: TicketStatus;
  priority: Priority;
  assignee: string;
  description: string;
  reporter: string;
  reporterType: "Karyawan" | "Mitra";
  unit: string;
  contact: string;
  email: string;
  identity: string;
  module: string;
  occurred: string;
  device: string;
  attachment: string;
  consent: boolean;
};
export const initialTickets: Ticket[] = [
  {
    id: "DEMO-001",
    ownerId: "USR-DEMO-001",
    assigneeId: "",
    title: "Tidak dapat membuka halaman pelaporan",
    system: "NusaDigi",
    category: "Error / Bug",
    impact: "Beberapa pengguna",
    status: "Open",
    priority: "Belum ditinjau",
    assignee: "",
    description: "Contoh kendala saat membuka menu pelaporan.",
    reporter: "Pelapor demo",
    reporterType: "Karyawan",
    unit: "NusaFeed",
    contact: "",
    email: "",
    identity: "",
    module: "Pelaporan",
    occurred: "",
    device: "Laptop",
    attachment: "",
    consent: false,
  },
  {
    id: "DEMO-002",
    ownerId: "USR-DEMO-002",
    assigneeId: "USR-DEMO-003",
    title: "Pengecekan hak akses akun",
    system: "Aplikasi internal",
    category: "Hak akses",
    impact: "Satu pengguna",
    status: "Assigned",
    priority: "P3",
    assignee: "IT Staff demo",
    description: "Contoh permintaan pengecekan hak akses.",
    reporter: "Pelapor demo",
    reporterType: "Mitra",
    unit: "Mitra demo",
    contact: "",
    email: "",
    identity: "",
    module: "Akun",
    occurred: "",
    device: "Laptop",
    attachment: "",
    consent: false,
  },
];
export const maintenanceStatuses = [
  "Draft",
  "Menunggu persetujuan",
  "Terjadwal",
  "Sedang berlangsung",
  "Verifikasi layanan",
  "Selesai",
] as const;
export type MaintenanceStatus = (typeof maintenanceStatuses)[number];
export type Maintenance = {
  id: string;
  title: string;
  system: string;
  kind: string;
  start: string;
  end: string;
  impact: string;
  audience: string;
  pic: string;
  description: string;
  status: MaintenanceStatus;
};
export function formatSchedule(value: string) {
  return value ? value.replace("T", " ") + " WIB" : "Belum ditentukan";
}
export function createDemoId(prefix: string) {
  return prefix + "-DEMO-" + crypto.randomUUID().slice(0, 8).toUpperCase();
}
