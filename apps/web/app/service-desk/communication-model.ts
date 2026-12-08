import { createDemoId, type Maintenance } from "./model";

export const contactSystems = [
  "NusaDigi",
  "Aplikasi internal",
  "Infrastruktur TI",
] as const;
export type ContactType = "Karyawan" | "Mitra";
export type Contact = {
  id: string;
  name: string;
  phone: string;
  type: ContactType;
  organization: string;
  systems: string[];
  consent: boolean;
  active: boolean;
};
export type MessageTemplate = { id: string; name: string; body: string };
export type Recipient = {
  id: string;
  name: string;
  phone: string;
  state: "Menunggu" | "Simulasi berhasil" | "Simulasi gagal" | "Dilewati";
  reason?: string;
};
export type Campaign = {
  id: string;
  reference: string;
  system: string;
  audience: string;
  event: string;
  message: string;
  recipientIds: string[];
  state:
    | "Draft"
    | "Menunggu persetujuan"
    | "Disetujui"
    | "Simulasi selesai"
    | "Dibatalkan";
  recipients: Recipient[];
  createdAt: string;
  finishedAt?: string;
};
export const initialContacts: Contact[] = [
  {
    id: "CT-DEMO-001",
    name: "Mitra A (demo)",
    phone: "+620000000001",
    type: "Mitra",
    organization: "Mitra demo A",
    systems: ["NusaDigi"],
    consent: true,
    active: true,
  },
  {
    id: "CT-DEMO-002",
    name: "Mitra B (demo)",
    phone: "+620000000002",
    type: "Mitra",
    organization: "Mitra demo B",
    systems: ["NusaDigi", "Aplikasi internal"],
    consent: true,
    active: true,
  },
  {
    id: "CT-DEMO-003",
    name: "Mitra tanpa izin (demo)",
    phone: "+620000000003",
    type: "Mitra",
    organization: "Mitra demo C",
    systems: ["NusaDigi"],
    consent: false,
    active: true,
  },
  {
    id: "CT-DEMO-004",
    name: "Karyawan A (demo)",
    phone: "+620000000004",
    type: "Karyawan",
    organization: "NusaFeed",
    systems: ["NusaDigi"],
    consent: true,
    active: true,
  },
  {
    id: "CT-DEMO-005",
    name: "Mitra nonaktif (demo)",
    phone: "+620000000005",
    type: "Mitra",
    organization: "Mitra demo D",
    systems: ["NusaDigi"],
    consent: true,
    active: false,
  },
  {
    id: "CT-DEMO-006",
    name: "Mitra sistem lain (demo)",
    phone: "+620000000006",
    type: "Mitra",
    organization: "Mitra demo E",
    systems: ["Aplikasi internal"],
    consent: true,
    active: true,
  },
];
export const defaultTemplate: MessageTemplate = {
  id: "TPL-DEMO-001",
  name: "Informasi maintenance",
  body: "INFORMASI MAINTENANCE SISTEM\n\nYth. {{penerima}},\n\n{{judul}}\nSistem: {{sistem}}\nMulai: {{mulai}} WIB\nEstimasi selesai: {{selesai}} WIB\nDampak: {{dampak}}\nStatus: {{status}}\n\n{{deskripsi}}\n\nTerima kasih atas pengertian dan kerja samanya.\nNusaDigi | Technology & Digital Engineering",
};
export function normalizePhone(value: string) {
  let p = value.trim().replace(/[\s()-]/g, "");
  if (p.startsWith("0")) p = "+62" + p.slice(1);
  else if (p.startsWith("62")) p = "+" + p;
  return /^\+[1-9]\d{7,14}$/.test(p) ? p : "";
}
export function matchingContacts(
  contacts: Contact[],
  system: string,
  audience: string,
) {
  const seen = new Set<string>();
  return contacts.filter((c) => {
    const matches =
      c.active &&
      c.consent &&
      !!normalizePhone(c.phone) &&
      c.systems.includes(system) &&
      (audience.includes("dan") ||
        (audience.startsWith("Mitra")
          ? c.type === "Mitra"
          : c.type === "Karyawan"));
    if (!matches || seen.has(c.phone)) return false;
    seen.add(c.phone);
    return true;
  });
}
export function renderMessage(template: MessageTemplate, m: Maintenance) {
  const values: Record<string, string> = {
    penerima: m.audience.startsWith("Mitra")
      ? "Mitra NusaQu"
      : m.audience.includes("dan")
        ? "Pengguna NusaQu"
        : "Karyawan NusaQu",
    judul: m.title,
    sistem: m.system,
    mulai: m.start.replace("T", " "),
    selesai: m.end.replace("T", " "),
    dampak: m.impact,
    status: m.status,
    deskripsi: m.description,
  };
  return template.body.replace(
    /\{\{(\w+)\}\}/g,
    (match, key: string) => values[key] ?? match,
  );
}
export function newCampaign(
  m: Maintenance,
  contacts: Contact[],
  template: MessageTemplate,
): Campaign {
  return {
    id: createDemoId("BLAST"),
    reference: m.id,
    system: m.system,
    audience: m.audience,
    event: "Maintenance " + m.status,
    message: renderMessage(template, m),
    recipientIds: matchingContacts(contacts, m.system, m.audience).map(
      (c) => c.id,
    ),
    state: "Draft",
    recipients: [],
    createdAt: new Date().toISOString(),
  };
}
export function parseCSV(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [],
    cell = "",
    quoted = false;
  const delimiter = text.split(/\r?\n/)[0].includes(";") ? ";" : ",";
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (c === '"') {
      if (quoted && text[i + 1] === '"') {
        cell += '"';
        i++;
      } else quoted = !quoted;
    } else if (!quoted && c === delimiter) {
      row.push(cell);
      cell = "";
    } else if (!quoted && (c === "\n" || c === "\r")) {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(cell);
      if (row.some((v) => v.trim())) rows.push(row);
      row = [];
      cell = "";
    } else cell += c;
  }
  if (quoted) throw Error("Kutip CSV tidak ditutup.");
  row.push(cell);
  if (row.some((v) => v.trim())) rows.push(row);
  return rows;
}
export function importContacts(text: string, existing: Contact[]) {
  const rows = parseCSV(text.replace(/^\uFEFF/, ""));
  const header = rows.shift()?.map((v) => v.trim().toLowerCase()) ?? [];
  const required = [
    "nama",
    "whatsapp",
    "tipe",
    "organisasi",
    "sistem",
    "persetujuan",
    "aktif",
  ];
  if (!required.every((k) => header.includes(k)))
    throw Error("Header CSV harus: " + required.join(", "));
  const added: Contact[] = [];
  const errors: string[] = [];
  const phones = new Set(existing.map((c) => normalizePhone(c.phone)));
  rows.forEach((row, i) => {
    const get = (k: string) => (row[header.indexOf(k)] ?? "").trim();
    const name = get("nama"),
      phone = normalizePhone(get("whatsapp")),
      type = get("tipe"),
      organization = get("organisasi");
    const systems = get("sistem")
      .split("|")
      .map((v) => v.trim())
      .filter(Boolean);
    const consent = get("persetujuan").toLowerCase(),
      active = get("aktif").toLowerCase();
    if (
      !name ||
      !phone ||
      !organization ||
      !["Mitra", "Karyawan"].includes(type) ||
      !systems.length ||
      systems.some((v) => !contactSystems.some((s) => s === v)) ||
      !["ya", "tidak"].includes(consent) ||
      !["ya", "tidak"].includes(active)
    ) {
      errors.push("Baris " + (i + 2) + ": data tidak valid.");
      return;
    }
    if (phones.has(phone)) {
      errors.push("Baris " + (i + 2) + ": nomor duplikat.");
      return;
    }
    phones.add(phone);
    added.push({
      id: createDemoId("CT"),
      name,
      phone,
      type: type as ContactType,
      organization,
      systems: [...new Set(systems)],
      consent: consent === "ya",
      active: active === "ya",
    });
  });
  return { added, errors };
}
