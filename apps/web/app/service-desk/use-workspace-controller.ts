"use client";
import { useState, useEffect } from "react";
import {
  statuses,
  createDemoId,
  type Ticket,
  type TicketStatus,
  type Maintenance,
  type MaintenanceStatus,
} from "./model";
import {
  timeNow,
  type Activity,
  type Notice,
  type Project,
  type Document,
  type DemoUser,
  type IntegrationSettings,
} from "./workspace-model";
import {
  roleList,
  defaultAccounts,
  has,
  maintenanceTransitions,
  type Role,
  type Permission,
} from "./rbac";
import {
  useDemoWorkspace,
  setDemoField,
  resetDemoWorkspace,
  makeDemoSession,
  authenticateDemo,
} from "./demo-session";
import {
  matchingContacts,
  normalizePhone,
  newCampaign,
  defaultTemplate,
  type Contact,
  type MessageTemplate,
  type Campaign,
  type Recipient,
} from "./communication-model";
import { menu, go, useWorkspaceHash } from "./workspace-navigation";

function save<T extends { id: string }>(items: T[], item: T) {
  return items.some((i) => i.id === item.id)
    ? items.map((i) => (i.id === item.id ? item : i))
    : [item, ...items];
}
export function useWorkspaceController() {
  const {
    session,
    matrix,
    tickets,
    maintenance,
    projects,
    documents,
    users,
    activity,
    notices,
    integration,
    contacts,
    templates,
    campaigns,
  } = useDemoWorkspace();
  const role: Role = session?.role ?? "Karyawan";
  const accountId = session?.accountId ?? "";
  const setTickets = (value: (prev: Ticket[]) => Ticket[]) =>
    setDemoField("tickets", value);
  const setMaintenance = (value: (prev: Maintenance[]) => Maintenance[]) =>
    setDemoField("maintenance", value);
  const setProjects = (value: (prev: Project[]) => Project[]) =>
    setDemoField("projects", value);
  const setDocuments = (value: (prev: Document[]) => Document[]) =>
    setDemoField("documents", value);
  const setUsers = (value: (prev: DemoUser[]) => DemoUser[]) =>
    setDemoField("users", value);
  const setActivity = (value: (prev: Activity[]) => Activity[]) =>
    setDemoField("activity", value);
  const setNotices = (value: (prev: Notice[]) => Notice[]) =>
    setDemoField("notices", value);
  const [authMessage, setAuthMessage] = useState("");
  useEffect(() => {
    if (!session) return;
    const timer = window.setTimeout(
      () => {
        setDemoField("session", null);
        setAuthMessage("Sesi demo berakhir. Silakan masuk kembali.");
      },
      Math.max(0, session.expiresAt - Date.now()),
    );
    return () => window.clearTimeout(timer);
  }, [session]);
  const [denied, setDenied] = useState("");
  const hash = useWorkspaceHash();
  const account = session
    ? users.find(
        (u) => u.id === accountId && u.active && u.roles.includes(role),
      )
    : undefined;
  const can = (p: Permission) => !!account && has(matrix, role, p);
  const canAny = (...p: Permission[]) => p.some(can);
  const staff = can("dashboard:operations");
  const engineers = users.filter(
    (u) => u.active && u.roles.some((r) => r === "IT Staff" || r === "IT Admin"),
  );
  const owns = (t: Ticket) => t.ownerId === accountId;
  const own = tickets.filter((t) => owns(t) && can("ticket:read:own"));
  const board = tickets.filter(
    (t) =>
      can("ticket:read:all") ||
      (can("ticket:read:assigned") && t.assigneeId === accountId),
  );
  const canSeeTicket = (t: Ticket) =>
    own.some((x) => x.id === t.id) || board.some((x) => x.id === t.id);
  const canHandle = (t: Ticket) => board.some((x) => x.id === t.id);
  const isMaintStaff = canAny(
    "maintenance:create",
    "maintenance:update",
    "maintenance:approve",
  );
  const visibleMenu = menu.filter((m) => {
    switch (m.id) {
      case "lapor":
        return can("ticket:create");
      case "tiket":
        return can("ticket:read:own");
      case "kanban":
        return canAny("ticket:read:all", "ticket:read:assigned");
      case "maintenance":
        return canAny(
          "maintenance:read",
          "maintenance:create",
          "maintenance:update",
          "maintenance:approve",
        );
      case "dokumentasi":
        return canAny(
          "documentation:read",
          "documentation:read:internal",
          "documentation:write",
          "documentation:publish",
        );
      case "proyek":
        return canAny(
          "project:read",
          "project:manage:all",
          "project:manage:assigned",
        );
      case "notifikasi":
        return canAny("notification:read", "notification:authorize");
      case "admin":
        return canAny("user:manage", "role:manage");
      case "kontak":
        return canAny("contact:read", "contact:manage");
      case "template":
        return canAny("template:read", "template:manage");
      case "blast":
        return canAny(
          "blast:read",
          "blast:prepare",
          "blast:approve",
          "blast:dispatch",
        );
      case "integrasi":
        return can("integration:manage");
      case "audit":
        return can("audit:read");
      default:
        return true;
    }
  });
  const canOpen = (v: string) => visibleMenu.some((m) => m.id === v);
  const requested = hash === "login" ? "ringkasan" : hash;
  const view = canOpen(requested) ? requested : "forbidden";
  const published = maintenance.filter((m) =>
    ["Terjadwal", "Sedang berlangsung", "Verifikasi layanan"].includes(
      m.status,
    ),
  );
  const publicMaintenance = maintenance.filter(
    (m) => !["Draft", "Menunggu persetujuan"].includes(m.status),
  );
  const dashboardTickets = staff ? board : own;
  const dashboardActivity = activity.filter((a) =>
    dashboardTickets.some((t) => t.id === a.ticketId),
  );
  function reject() {
    setDenied(
      "Aksi tidak diizinkan untuk role atau akun aktif pada simulasi ini.",
    );
  }
  function log(ticketId: string, text: string) {
    setActivity((prev) => [
      { id: createDemoId("ACT"), ticketId, text, actor: role, time: timeNow() },
      ...prev,
    ]);
  }
  function queue(
    reference: string,
    audience: string,
    event: string,
    message: string,
  ) {
    setNotices((prev) => [
      {
        id: createDemoId("MSG"),
        reference,
        audience,
        event,
        message,
        time: timeNow(),
        state: "Menunggu otorisasi",
      },
      ...prev,
    ]);
  }
  function addTicket(ticket: Ticket) {
    if (!can("ticket:create") || !account) return reject();
    const record = {
      ...ticket,
      ownerId: account.id,
      reporter: account.name,
      assigneeId: "",
      assignee: "",
      status: "Open" as const,
      priority: "Belum ditinjau" as const,
    };
    setTickets((prev) => [record, ...prev]);
    log(ticket.id, "Laporan diterima (demo).");
    if (ticket.consent)
      queue(
        ticket.id,
        "Pelapor demo",
        "Laporan diterima",
        "Laporan " + ticket.id + " diterima. Status: Open.",
      );
  }
  function allowedTicket(t: Ticket): TicketStatus[] {
    if (!can("ticket:status") || !canHandle(t) || t.status === "Closed")
      return [t.status];
    const allowed: TicketStatus[] = can("ticket:read:all")
      ? [...statuses]
      : ["Assigned", "In Progress", "Waiting for Information", "Resolved"];
    return [...new Set([t.status, ...allowed])];
  }
  function update(id: string, patch: Partial<Ticket>) {
    const current = tickets.find((t) => t.id === id);
    if (!current || !canHandle(current)) return reject();
    const next: Partial<Ticket> = {};
    if (patch.status !== undefined) {
      if (!allowedTicket(current).includes(patch.status)) return reject();
      next.status = patch.status;
    }
    if (patch.priority !== undefined) {
      if (!can("ticket:priority")) return reject();
      next.priority = patch.priority;
    }
    setTickets((prev) =>
      prev.map((t) => (t.id === id ? { ...t, ...next } : t)),
    );
    if (next.status && next.status !== current.status) {
      log(id, "Status: " + current.status + " menjadi " + next.status);
      if (current.consent)
        queue(
          id,
          "Pelapor demo",
          "Pembaruan tiket",
          "Tiket " + id + ": " + next.status + ".",
        );
    }
    if (next.priority && next.priority !== current.priority)
      log(id, "Prioritas: " + next.priority);
  }
  function assign(id: string, userId: string) {
    const current = tickets.find((t) => t.id === id);
    const engineer = engineers.find((u) => u.id === userId);
    if (
      !current ||
      !canHandle(current) ||
      !can("ticket:assign") ||
      (userId && !engineer) ||
      current.status === "Closed"
    )
      return reject();
    setTickets((prev) =>
      prev.map((t) =>
        t.id === id
          ? {
              ...t,
              assigneeId: userId,
              assignee: engineer?.name ?? "",
              status: t.status === "Open" && userId ? "Assigned" : t.status,
            }
          : t,
      ),
    );
    log(id, "PIC: " + (engineer?.name ?? "Belum ditugaskan"));
  }
  function reply(id: string, text: string) {
    const t = tickets.find((t) => t.id === id);
    if (
      !t ||
      !can("ticket:reply") ||
      !canSeeTicket(t) ||
      t.status === "Closed" ||
      !text.trim()
    )
      return reject();
    log(id, text.trim());
  }
  function closeOwn(id: string) {
    const t = tickets.find((t) => t.id === id);
    if (
      !t ||
      !owns(t) ||
      !can("ticket:read:own") ||
      !can("ticket:close:own") ||
      t.status !== "Resolved"
    )
      return reject();
    setTickets((prev) =>
      prev.map((x) => (x.id === id ? { ...x, status: "Closed" } : x)),
    );
    log(id, "Pelapor mengonfirmasi penyelesaian.");
    if (t.consent)
      queue(
        id,
        "Pelapor demo",
        "Tiket ditutup",
        "Tiket " + id + " telah ditutup.",
      );
  }
  function addMaintenance(m: Maintenance) {
    if (!can("maintenance:create")) return reject();
    setMaintenance((prev) => [{ ...m, status: "Draft" }, ...prev]);
    log(m.id, "Draft maintenance dibuat.");
  }
  function updateMaintenance(id: string, status: MaintenanceStatus) {
    const current = maintenance.find((m) => m.id === id);
    if (
      !current ||
      !maintenanceTransitions(
        current.status,
        can("maintenance:update"),
        can("maintenance:approve"),
      ).includes(status)
    )
      return reject();
    if (current.status === status) return;
    setMaintenance((prev) =>
      prev.map((m) => (m.id === id ? { ...m, status } : m)),
    );
    log(id, "Maintenance: " + current.status + " menjadi " + status);
    if (["Terjadwal", "Sedang berlangsung", "Selesai"].includes(status)) {
      const next = newCampaign(
        { ...current, status },
        contacts,
        templates.find((t) => t.id === defaultTemplate.id) ?? defaultTemplate,
      );
      setDemoField("campaigns", (prev) => [next, ...prev]);
      log(
        next.id,
        "Draft kampanye WhatsApp dibuat untuk " +
          next.recipientIds.length +
          " kontak yang memenuhi syarat.",
      );
    }
  }
  function saveContact(c: Contact) {
    if (!can("contact:manage")) {
      reject();
      return false;
    }
    const phone = normalizePhone(c.phone);
    if (
      !phone ||
      contacts.some((x) => x.id !== c.id && normalizePhone(x.phone) === phone)
    ) {
      setDenied("Nomor kontak tidak valid atau duplikat.");
      return false;
    }
    setDemoField("contacts", (prev) => save(prev, { ...c, phone }));
    log(c.id, "Kontak penerima disimpan.");
    return true;
  }
  function addContacts(items: Contact[]) {
    if (!can("contact:manage")) {
      reject();
      return false;
    }
    const seen = new Set(contacts.map((c) => normalizePhone(c.phone)));
    for (const c of items) {
      const phone = normalizePhone(c.phone);
      if (!phone || seen.has(phone)) {
        setDenied(
          "Import dibatalkan: nomor tidak valid atau duplikat. Validasi ulang.",
        );
        return false;
      }
      seen.add(phone);
    }
    setDemoField("contacts", (prev) => [...items, ...prev]);
    log("CONTACT-IMPORT", items.length + " kontak demo diimpor.");
    return true;
  }
  function saveTemplate(t: MessageTemplate) {
    if (!can("template:manage")) return reject();
    setDemoField("templates", (prev) => save(prev, t));
    log(t.id, "Template teks diperbarui.");
  }
  function selectTargets(id: string, ids: string[]) {
    const item = campaigns.find((c) => c.id === id);
    if (!can("blast:prepare") || !item || item.state !== "Draft")
      return reject();
    const eligible = new Set(
      matchingContacts(contacts, item.system, item.audience).map((c) => c.id),
    );
    if (ids.some((x) => !eligible.has(x))) return reject();
    setDemoField("campaigns", (prev) =>
      prev.map((c) =>
        c.id === id ? { ...c, recipientIds: [...new Set(ids)] } : c,
      ),
    );
  }
  function transitionBlast(
    id: string,
    action: "submit" | "approve" | "dispatch" | "cancel",
  ) {
    const item = campaigns.find((c) => c.id === id);
    if (!item) return reject();
    const eligible = matchingContacts(
      contacts,
      item.system,
      item.audience,
    ).filter((c) => item.recipientIds.includes(c.id));
    let patch: Partial<Campaign>;
    if (
      action === "submit" &&
      can("blast:prepare") &&
      item.state === "Draft" &&
      eligible.length
    )
      patch = {
        state: "Menunggu persetujuan",
        recipientIds: eligible.map((c) => c.id),
      };
    else if (
      action === "approve" &&
      can("blast:approve") &&
      item.state === "Menunggu persetujuan" &&
      eligible.length
    )
      patch = { state: "Disetujui", recipientIds: eligible.map((c) => c.id) };
    else if (
      action === "cancel" &&
      can("blast:approve") &&
      ["Draft", "Menunggu persetujuan", "Disetujui"].includes(item.state)
    )
      patch = { state: "Dibatalkan" };
    else if (
      action === "dispatch" &&
      can("blast:dispatch") &&
      integration.enabled &&
      item.state === "Disetujui" &&
      eligible.length
    ) {
      const recipients: Recipient[] = item.recipientIds.map((cid, index) => {
        const c = contacts.find((x) => x.id === cid);
        const allowed = eligible.some((x) => x.id === cid);
        return {
          id: cid,
          name: c?.name ?? "Kontak tidak tersedia",
          phone: c?.phone ?? "",
          state: !allowed
            ? "Dilewati"
            : index % 5 === 4
              ? "Simulasi gagal"
              : "Simulasi berhasil",
          reason: !allowed
            ? "Kontak tidak memenuhi syarat saat simulasi"
            : index % 5 === 4
              ? "Contoh kegagalan provider (simulasi)"
              : undefined,
        };
      });
      patch = {
        state: "Simulasi selesai",
        recipients,
        finishedAt: new Date().toISOString(),
      };
    } else return reject();
    setDemoField("campaigns", (prev) =>
      prev.map((c) => (c.id === id ? { ...c, ...patch } : c)),
    );
    log(
      id,
      "Kampanye WhatsApp: " + patch.state + ". Tidak ada pengiriman nyata.",
    );
  }

  const canEditProject = (p: Project) =>
    can("project:manage:all") ||
    (can("project:manage:assigned") && p.ownerId === accountId);
  function saveProject(p: Project) {
    const existing = projects.find((x) => x.id === p.id);
    if (existing ? !canEditProject(existing) : !can("project:manage:all"))
      return reject();
    if (!can("project:manage:all") && existing) {
      p = { ...p, owner: existing.owner, ownerId: existing.ownerId };
    }
    if (
      p.ownerId &&
      !engineers.some((u) => u.id === p.ownerId) &&
      existing?.ownerId !== p.ownerId
    )
      return reject();
    setProjects((prev) => save(prev, p));
    log(p.id, existing ? "Proyek diperbarui." : "Proyek dibuat.");
  }
  function saveDocument(d: Document) {
    if (!can("documentation:write") && !can("documentation:publish"))
      return reject();
    if (d.status === "Published" && !can("documentation:publish"))
      return reject();
    if (!can("documentation:write")) return reject();
    setDocuments((prev) => save(prev, d));
    log(d.id, "Dokumen disimpan · " + d.status);
  }
  function authorize(id: string) {
    if (!can("notification:authorize") || !integration.enabled) return reject();
    const n = notices.find((x) => x.id === id);
    if (!n || n.state !== "Menunggu otorisasi") return;
    setNotices((prev) =>
      prev.map((x) =>
        x.id === id ? { ...x, state: "Diotorisasi (demo)" } : x,
      ),
    );
    log(id, "Pesan diotorisasi; tidak dikirim ke WhatsApp.");
  }
  function saveUser(u: DemoUser) {
    if (
      !can("user:manage") ||
      u.id === defaultAccounts["IT Admin"] ||
      !u.roles.length ||
      u.roles.some((r) => !roleList.includes(r))
    )
      return reject();
    setUsers((prev) => save(prev, u));
    log(u.id, "Akun dan role diperbarui.");
  }
  function savePermissions(r: Role, p: Permission[]) {
    if (!can("role:manage") || r === "IT Admin") return reject();
    setDemoField("matrix", (prev) => ({ ...prev, [r]: [...new Set(p)] }));
    log(r, "Permission role diperbarui.");
  }
  function saveIntegration(s: IntegrationSettings) {
    if (!can("integration:manage")) return reject();
    setDemoField("integration", s);
    log("WhatsApp", "Konfigurasi simulasi diperbarui.");
  }
  function reset() {
    if (!can("role:manage")) return reject();
    resetDemoWorkspace();
    setDenied("");
    setAuthMessage(
      "Data review dikembalikan ke kondisi awal. Silakan masuk kembali.",
    );
    go("login");
  }
  function login(username: string, password: string) {
    const next = authenticateDemo(users, username, password);
    if (!next || !next.roles.length) return false;
    const nextRole = next.roles[0];
    setDemoField("session", makeDemoSession(next.id, nextRole));
    setDemoField("activity", (prev) => [
      {
        id: createDemoId("ACT"),
        ticketId: next.id,
        text: "Masuk ke sesi demo.",
        actor: nextRole,
        time: timeNow(),
      },
      ...prev,
    ]);
    setAuthMessage("");
    setDenied("");
    if (hash === "login") go("ringkasan");
    return true;
  }
  function logout() {
    if (account) log(account.id, "Keluar dari sesi demo.");
    setDemoField("session", null);
    setDenied("");
    setAuthMessage("Anda telah keluar dari sesi demo.");
    go("login");
  }
  function chooseRole(r: Role) {
    if (!session || !account?.roles.includes(r)) return reject();
    setDemoField("session", { ...session, role: r });
    log(account.id, "Role aktif diubah menjadi " + r);
    setDenied("");
    go("ringkasan");
  }
  return {
    session,
    matrix,
    role,
    accountId,
    account,
    authMessage,
    denied,
    setDenied,
    view,
    requested,
    can,
    canOpen,
    staff,
    engineers,
    own,
    board,
    isMaintStaff,
    visibleMenu,
    published,
    publicMaintenance,
    dashboardTickets,
    dashboardActivity,
    maintenance,
    projects,
    documents,
    users,
    activity,
    notices,
    integration,
    contacts,
    templates,
    campaigns,
    login,
    logout,
    chooseRole,
    addTicket,
    allowedTicket,
    update,
    assign,
    reply,
    closeOwn,
    addMaintenance,
    updateMaintenance,
    saveContact,
    addContacts,
    saveTemplate,
    selectTargets,
    transitionBlast,
    canEditProject,
    saveProject,
    saveDocument,
    authorize,
    saveUser,
    savePermissions,
    saveIntegration,
    reset,
  };
}
