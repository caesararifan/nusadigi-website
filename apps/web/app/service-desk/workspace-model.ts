import type { Role } from "./rbac";

export type Activity = {
  id: string;
  ticketId: string;
  actor: Role;
  text: string;
  time: string;
};
export type Notice = {
  id: string;
  reference: string;
  audience: string;
  event: string;
  message: string;
  time: string;
  state: "Menunggu otorisasi" | "Diotorisasi (demo)";
};
export type Project = {
  id: string;
  name: string;
  owner: string;
  ownerId: string;
  description: string;
  stage: string;
  progress: number;
  next: string;
};
export type Document = {
  id: string;
  title: string;
  project: string;
  kind: string;
  version: string;
  access: string;
  status: string;
  content: string;
};
export type DemoUser = {
  id: string;
  name: string;
  roles: Role[];
  active: boolean;
};

export const initialProjects: Project[] = [
  {
    id: "PRJ-DEMO-003",
    name: "NusaDigi",
    owner: "IT Staff demo",
    ownerId: "USR-DEMO-003",
    description: "Contoh pengembangan portal pelaporan dan dukungan internal.",
    stage: "Dalam pengembangan",
    progress: 40,
    next: "Review alur pelaporan",
  },
];
export const initialDocuments: Document[] = [
  {
    id: "DOC-DEMO-001",
    title: "Panduan pelaporan kendala",
    project: "NusaDigi",
    kind: "Panduan pengguna",
    version: "0.1",
    access: "Semua pengguna",
    status: "Published",
    content:
      "Contoh panduan: pilih sistem terdampak, jelaskan langkah yang menyebabkan kendala, dan sertakan bukti tanpa data rahasia. Simpan nomor tiket untuk melihat tindak lanjut.",
  },
  {
    id: "DOC-DEMO-002",
    title: "Contoh dokumentasi teknis portal",
    project: "NusaDigi",
    kind: "Dokumentasi teknis",
    version: "0.1",
    access: "Tim internal",
    status: "Draft",
    content:
      "Contoh dokumen untuk review. Arsitektur dan konfigurasi aktual tidak dimuat pada prototype ini.",
  },
];
export const initialUsers: DemoUser[] = [
  { id: "USR-DEMO-001", name: "Karyawan demo", roles: ["Karyawan"], active: true },
  { id: "USR-DEMO-002", name: "Mitra demo", roles: ["Mitra"], active: true },
  { id: "USR-DEMO-003", name: "IT Staff demo", roles: ["IT Staff"], active: true },
  { id: "USR-DEMO-004", name: "IT Admin demo", roles: ["IT Admin"], active: true },
];
export function timeNow() {
  return (
    new Intl.DateTimeFormat("id-ID", {
      dateStyle: "short",
      timeStyle: "short",
      timeZone: "Asia/Jakarta",
    }).format(new Date()) + " WIB"
  );
}
export type IntegrationSettings = {
  provider: string;
  sender: string;
  template: string;
  enabled: boolean;
};
export const initialIntegration: IntegrationSettings = {
  provider: "WhatsApp Cloud API",
  sender: "NusaDigi demo",
  template: "maintenance_update_demo",
  enabled: false,
};
