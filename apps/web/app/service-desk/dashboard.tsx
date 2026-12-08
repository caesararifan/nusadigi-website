import {
  formatSchedule,
  statuses,
  type Ticket,
  type Maintenance,
} from "./model";
import type { Role } from "./rbac";
import type { Activity, Project, Document } from "./workspace-model";

export function Dashboard({
  role,
  staff,
  canApproveMaintenance,
  pendingBlasts,
  tickets,
  maintenance,
  projects,
  documents,
  activity,
  onView,
  canCreate,
  canOpen,
}: {
  role: Role;
  staff: boolean;
  canApproveMaintenance: boolean;
  pendingBlasts?: number;
  tickets: Ticket[];
  maintenance: Maintenance[];
  projects: Project[];
  documents: Document[];
  activity: Activity[];
  onView: (v: string) => void;
  canCreate: boolean;
  canOpen: (v: string) => boolean;
}) {
  const counts = staff
    ? [
        {
          label: "Tiket aktif",
          n: tickets.filter(
            (t) => t.status !== "Closed" && t.status !== "Resolved",
          ).length,
          view: "kanban",
        },
        {
          label: "Dalam penanganan",
          n: tickets.filter((t) => t.status === "In Progress").length,
          view: "kanban",
        },
        {
          label: "Maintenance terjadwal",
          n: maintenance.filter((m) => m.status === "Terjadwal").length,
          view: "maintenance",
        },
        {
          label: "Proyek aktif",
          n: projects.filter((p) => p.stage === "Dalam pengembangan").length,
          view: "proyek",
        },
      ]
    : [
        { label: "Tiket saya", n: tickets.length, view: "tiket" },
        {
          label: "Perlu konfirmasi saya",
          n: tickets.filter((t) => t.status === "Resolved").length,
          view: "tiket",
        },
        {
          label: "Maintenance terjadwal",
          n: maintenance.filter((m) => m.status === "Terjadwal").length,
          view: "maintenance",
        },
        {
          label: "Panduan tersedia",
          n: documents.filter(
            (d) => d.status === "Published" && d.access === "Semua pengguna",
          ).length,
          view: "dokumentasi",
        },
      ];
  const ticketView = staff ? "kanban" : "tiket";
  return (
    <section id="ringkasan" className="sd-section sd-dashboard">
      <div className="sd-dashboard-heading nd-dashboard-hero">
        <div>
          <span className="nd-dashboard-kicker">NUSADIGI / SERVICE DESK</span><h1>{staff ? "Ringkasan operasional" : "Portal pengguna"}</h1>
          <p>{role} · Pantau pekerjaan dan informasi layanan teknologi.</p>
        </div>
        {canCreate && (
          <button className="sd-primary" onClick={() => onView("lapor")}>
            Buat laporan
          </button>
        )}
      </div>
      {(canApproveMaintenance || pendingBlasts !== undefined) && (
        <section className="sd-panel" aria-label="Antrean persetujuan">
          <h2>Menunggu persetujuan</h2>
          <div className="sd-actions">
            {canApproveMaintenance && <button className="sd-secondary" onClick={() => onView("maintenance")}>Maintenance · {maintenance.filter((m) => m.status === "Menunggu persetujuan").length}</button>}
            {pendingBlasts !== undefined && <button className="sd-secondary" onClick={() => onView("blast")}>WhatsApp Blast · {pendingBlasts}</button>}
          </div>
        </section>
      )}
      <div className="sd-metrics">
        {counts
          .filter((c) => canOpen(c.view))
          .map((c) => (
            <button
              className="sd-metric"
              key={c.label}
              onClick={() => onView(c.view)}
            >
              <span>{c.label}</span>
              <strong>{c.n}</strong>

            </button>
          ))}
      </div>
      <div className="nd-dashboard-label"><h2>Aktivitas layanan</h2><span>Ringkasan sesi saat ini</span></div>
      <div className="sd-dashboard-grid">
        <section className="sd-panel sd-dashboard-table">
          <div className="sd-panel-heading">
            <div>
              <h3>{staff ? "Tiket terbaru" : "Tiket saya"}</h3>
              <p>Daftar laporan yang dapat Anda akses.</p>
            </div>
            {canOpen(ticketView) && (
              <button
                className="sd-secondary"
                onClick={() => onView(ticketView)}
              >
                Lihat semua
              </button>
            )}
          </div>
          <div className="sd-table-scroll">
            <table className="sd-table">
              <thead>
                <tr>
                  <th>Tiket / Judul</th>
                  <th>Sistem</th>
                  <th>Prioritas</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {tickets.slice(0, 6).map((t) => (
                  <tr key={t.id}>
                    <td>
                      <small className="sd-muted">{t.id}</small>
                      <button
                        className="sd-ticket-title"
                        onClick={() => onView(ticketView)}
                      >
                        {t.title}
                      </button>
                    </td>
                    <td>{t.system}</td>
                    <td>
                      <span
                        className={"sd-priority " + t.priority.toLowerCase()}
                      >
                        {t.priority}
                      </span>
                    </td>
                    <td>
                      <span className="sd-status" data-status={t.status}>
                        {t.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!tickets.length && (
              <p className="sd-empty">
                Belum ada laporan yang dapat ditampilkan.
              </p>
            )}
          </div>
        </section>
        <section className="sd-panel sd-distribution">
          <h3>Distribusi tiket</h3>
          <p className="sd-muted">{tickets.length} tiket tersedia</p>
          {statuses.map((s) => {
            const n = tickets.filter((t) => t.status === s).length;
            return (
              <div className="sd-bar-row" key={s}>
                <span>{s}</span>
                <strong>{n}</strong>
                <div className="sd-bar" data-status={s}>
                  <div
                    style={{
                      width:
                        (tickets.length ? (n / tickets.length) * 100 : 0) + "%",
                    }}
                  />
                </div>
              </div>
            );
          })}
        </section>
      </div>
      <div className="nd-dashboard-label"><h2>Operasional &amp; aktivitas</h2></div>
      <div className="sd-overview-grid">
        <section className="sd-panel">
          <div className="sd-panel-heading">
            <h3>Maintenance terjadwal</h3>
            {canOpen("maintenance") && (
              <button
                className="sd-secondary"
                onClick={() => onView("maintenance")}
              >
                Lihat jadwal
              </button>
            )}
          </div>
          {maintenance
            .filter(
              (m) =>
                m.status === "Terjadwal" || m.status === "Sedang berlangsung",
            )
            .slice(0, 4)
            .map((m) => (
              <div className="sd-activity" key={m.id}>
                <small>
                  {m.system} · {m.status}
                </small>
                <p>
                  <strong>{m.title}</strong>
                </p>
                <small>{formatSchedule(m.start)}</small>
              </div>
            ))}
          {!maintenance.some(
            (m) =>
              m.status === "Terjadwal" || m.status === "Sedang berlangsung",
          ) && <p className="sd-empty">Belum ada jadwal maintenance demo.</p>}
        </section>
        <section className="sd-panel">
          <h3>Aktivitas terakhir</h3>
          {activity.slice(0, 5).map((a) => (
            <div className="sd-activity" key={a.id}>
              <small>
                {a.time} · {a.actor}
              </small>
              <p>
                {a.ticketId} · {a.text}
              </p>
            </div>
          ))}
          {!activity.length && (
            <p className="sd-empty">Belum ada aktivitas pada sesi demo.</p>
          )}
        </section>
      </div>
    </section>
  );
}
