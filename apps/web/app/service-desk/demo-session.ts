"use client";

import { useSyncExternalStore } from "react";
import { initialTickets, type Ticket, type Maintenance } from "./model";
import {
  initialProjects,
  initialDocuments,
  initialUsers,
  type Project,
  type Document,
  type DemoUser,
  type Activity,
  type Notice,
} from "./workspace-model";
import {
  initialIntegration,
  type IntegrationSettings,
} from "./workspace-model";
import {
  initialContacts,
  defaultTemplate,
  type Contact,
  type MessageTemplate,
  type Campaign,
} from "./communication-model";
import {
  initialPermissions,
  allPermissions,
  roleList,
  type Role,
  type PermissionMatrix,
} from "./rbac";

export type DemoSession = { accountId: string; role: Role; expiresAt: number };
type Workspace = {
  version: 1;
  session: DemoSession | null;
  matrix: PermissionMatrix;
  tickets: Ticket[];
  maintenance: Maintenance[];
  projects: Project[];
  documents: Document[];
  users: DemoUser[];
  activity: Activity[];
  notices: Notice[];
  integration: IntegrationSettings;
  contacts: Contact[];
  templates: MessageTemplate[];
  campaigns: Campaign[];
};
const key = "nusadigi-review-workspace-v1";
const initial: Workspace = {
  version: 1,
  session: null,
  matrix: initialPermissions,
  tickets: initialTickets,
  maintenance: [],
  projects: initialProjects,
  documents: initialDocuments,
  users: initialUsers,
  activity: [],
  notices: [],
  integration: initialIntegration,
  contacts: initialContacts,
  templates: [defaultTemplate],
  campaigns: [],
};
let cached: Workspace | undefined;
const listeners = new Set<() => void>();
function load(): Workspace {
  if (typeof window === "undefined") return initial;
  if (cached) return cached;
  try {
    const raw = window.sessionStorage.getItem(key);
    if (raw) {
      const data: Workspace = JSON.parse(raw);
      if (
        data.version === 1 &&
        Array.isArray(data.users) &&
        Array.isArray(data.tickets) &&
        Array.isArray(data.maintenance) &&
        Array.isArray(data.projects) &&
        Array.isArray(data.documents) &&
        Array.isArray(data.activity) &&
        Array.isArray(data.notices) &&
        data.integration &&
        roleList.every((r) => Array.isArray(data.matrix?.[r]))
      ) {
        const s = data.session;
        const valid =
          !!s &&
          s.expiresAt > Date.now() &&
          roleList.includes(s.role) &&
          data.users.some(
            (u) => u.id === s.accountId && u.active && u.roles.includes(s.role),
          );
        const migration = !Array.isArray(data.contacts);
        const matrix = migration
          ? (Object.fromEntries(
              roleList.map((r) => [
                r,
                [
                  ...new Set([
                    ...data.matrix[r],
                    ...initialPermissions[r].filter(
                      (p) =>
                        p.startsWith("contact:") ||
                        p.startsWith("template:") ||
                        p.startsWith("blast:"),
                    ),
                  ]),
                ],
              ]),
            ) as PermissionMatrix)
          : data.matrix;
        cached = {
          ...data,
          matrix: { ...matrix, "Super Admin": [...allPermissions] },
          contacts: Array.isArray(data.contacts)
            ? data.contacts
            : initialContacts,
          templates: Array.isArray(data.templates)
            ? data.templates
            : [defaultTemplate],
          campaigns: Array.isArray(data.campaigns) ? data.campaigns : [],
          session: valid ? s : null,
        };
        return cached;
      }
    }
  } catch {
    /* Storage unavailable or invalid: use a new demo session. */
  }
  cached = initial;
  return cached;
}
function persist(next: Workspace) {
  cached = next;
  try {
    window.sessionStorage.setItem(key, JSON.stringify(next));
  } catch {
    /* Demo continues in memory. */
  }
  listeners.forEach((listener) => listener());
}
function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
function serverSnapshot() {
  return initial;
}
export function useDemoWorkspace() {
  return useSyncExternalStore(subscribe, load, serverSnapshot);
}
export function setDemoField<K extends keyof Workspace>(
  field: K,
  value: Workspace[K] | ((prev: Workspace[K]) => Workspace[K]),
) {
  const state = load();
  const next =
    typeof value === "function"
      ? (value as (prev: Workspace[K]) => Workspace[K])(state[field])
      : value;
  persist({ ...state, [field]: next });
}
export function resetDemoWorkspace() {
  persist(initial);
}
export function makeDemoSession(accountId: string, role: Role): DemoSession {
  return { accountId, role, expiresAt: Date.now() + 8 * 60 * 60 * 1000 };
}
const aliases: Record<string, string> = {
  "USR-DEMO-001": "karyawan",
  "USR-DEMO-002": "mitra",
  "USR-DEMO-003": "engineer",
  "USR-DEMO-004": "superadmin",
  "USR-DEMO-005": "manager",
  "USR-DEMO-006": "support",
  "USR-DEMO-007": "karyawan2",
  "USR-DEMO-008": "engineer2",
};
export function demoUsername(id: string) {
  return aliases[id] ?? id.toLowerCase();
}
export function demoPassword(id: string) {
  return "demo-" + id.split("-").pop()!.toLowerCase();
}
export function authenticateDemo(
  users: DemoUser[],
  username: string,
  password: string,
): DemoUser | undefined {
  const normalized = username.trim().toLowerCase();
  return users.find(
    (u) =>
      u.active &&
      (demoUsername(u.id) === normalized ||
        u.id.toLowerCase() === normalized) &&
      demoPassword(u.id) === password,
  );
}
