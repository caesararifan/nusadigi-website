"use client";
import { useState } from "react";
import {
  statuses,
  formatSchedule,
  type Ticket,
  type TicketStatus,
  type Priority,
} from "./model";
import type { Activity, DemoUser } from "./workspace-model";
import { Field, Options, read } from "./form-ui";
import { TicketHistory } from "./ticket-tracker";
import { DetailDrawer } from "./workspace-ui";

const priorities: Priority[] = ["Belum ditinjau", "P1", "P2", "P3", "P4", "P5"];

export function Kanban({
  tickets,
  onUpdate,
  activity,
  onReply,
  canAssign,
  canPriority,
  canReply,
  allowed,
  engineers,
  onAssign,
}: {
  tickets: Ticket[];
  onUpdate: (id: string, patch: Partial<Ticket>) => void;
  activity: Activity[];
  onReply: (id: string, text: string) => void;
  canAssign: boolean;
  canPriority: boolean;
  canReply: boolean;
  allowed: (t: Ticket) => TicketStatus[];
  engineers: DemoUser[];
  onAssign: (id: string, userId: string) => void;
}) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("");
  const [mode, setMode] = useState<"board" | "list">("board");
  const [unassignedOnly, setUnassignedOnly] = useState(false);
  const [priorityFilter, setPriorityFilter] = useState("");
  const [selected, setSelected] = useState("");
  const [dragging, setDragging] = useState("");
  const [message, setMessage] = useState("");
  const ticket = tickets.find((t) => t.id === selected);
  const filtered = tickets.filter(
    (t) =>
      (!canAssign || !unassignedOnly || (!t.assigneeId && t.status !== "Closed" && t.status !== "Resolved")) &&
      (!filter || t.system === filter) &&
      (!priorityFilter || t.priority === priorityFilter) &&
      [t.id, t.title, t.system, t.assignee]
        .join(" ")
        .toLowerCase()
        .includes(search.toLowerCase()),
  );
  function move(id: string, status: TicketStatus) {
    const current = tickets.find((t) => t.id === id);
    if (
      !current ||
      !allowed(current).includes(status) ||
      status === current.status
    ) {
      setDragging("");
      return;
    }
    onUpdate(id, { status });
    setMessage(current.id + " dipindahkan ke " + status + ".");
    setDragging("");
  }
  return (
    <section id="kanban" className="sd-section">
      <div className="sd-section-heading">
        <div>
          <h2>Kanban Board</h2>
        </div>
        <p>
          Kelola antrean dan penugasan tiket. Seret tiket ke kolom lain atau ubah status
          dari detail tiket.
        </p>
      </div>
      {canAssign && (
        <label className="sd-check">
          <input type="checkbox" checked={unassignedOnly} onChange={(e) => setUnassignedOnly(e.target.checked)} />
          Hanya tiket aktif yang belum ditugaskan
        </label>
      )}
      <div className="sd-board-tools">
        <label className="sd-field">
          <span>Cari tiket</span>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Nomor, judul, atau nama petugas"
          />
        </label>
        <label className="sd-field">
          <span>Sistem</span>
          <select value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option value="">Semua sistem</option>
            <Options values={[...new Set(tickets.map((t) => t.system))]} />
          </select>
        </label>
        <label className="sd-field">
          <span>Prioritas</span>
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
          >
            <option value="">Semua prioritas</option>
            <Options values={priorities} />
          </select>
        </label>
        <div className="sd-view-toggle" aria-label="Tampilan tiket">
          <button
            type="button"
            aria-pressed={mode === "board"}
            onClick={() => setMode("board")}
          >
            Board
          </button>
          <button
            type="button"
            aria-pressed={mode === "list"}
            onClick={() => setMode("list")}
          >
            List
          </button>
        </div>
        <span className="sd-muted">{filtered.length} tiket</span>
      </div>
      <p className="sd-live" role="status">
        {message}
      </p>
      {mode === "board" ? (
        <div className="sd-board" aria-label="Kolom status tiket" tabIndex={0}>
          {statuses.map((status) => (
            <div
              key={status}
              data-status={status}
              className={"sd-column" + (dragging ? " sd-drop-ready" : "")}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                move(e.dataTransfer.getData("text/plain"), status);
              }}
            >
              <div className="sd-column-head">
                <h3>
                  <span className="sd-status-dot" />
                  {status}
                </h3>
                <span>
                  {filtered.filter((t) => t.status === status).length}
                </span>
              </div>
              {filtered
                .filter((t) => t.status === status)
                .map((t) => (
                  <article
                    key={t.id}
                    className="sd-ticket"
                    draggable={allowed(t).length > 1}
                    onDragStart={(e) => {
                      e.dataTransfer.setData("text/plain", t.id);
                      e.dataTransfer.effectAllowed = "move";
                      setDragging(t.id);
                    }}
                    onDragEnd={() => setDragging("")}
                  >
                    <span className="sd-ticket-id">{t.id}</span>
                    <button
                      type="button"
                      className="sd-ticket-title"
                      onClick={() => setSelected(t.id)}
                    >
                      {t.title}
                    </button>
                    <p>
                      {t.system} · {t.reporterType}
                    </p>
                    <span className={"sd-priority " + t.priority.toLowerCase()}>
                      {t.priority}
                    </span>
                    <p>{t.assignee || "Belum ditugaskan"}</p>
                    <label className="sd-field">
                      <span>Pindahkan status</span>
                      <select
                        aria-label={"Status " + t.id}
                        value={t.status}
                        disabled={allowed(t).length <= 1}
                        onChange={(e) =>
                          move(t.id, e.target.value as TicketStatus)
                        }
                      >
                        <Options values={allowed(t)} />
                      </select>
                    </label>
                  </article>
                ))}
              {!filtered.some((t) => t.status === status) && (
                <p className="sd-empty">Belum ada tiket</p>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="sd-table-scroll sd-data-table">
          <table className="sd-table">
            <thead>
              <tr>
                <th>ID / Judul</th>
                <th>Sistem</th>
                <th>Prioritas</th>
                <th>PIC</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((t) => (
                <tr key={t.id}>
                  <td>
                    <small className="sd-muted">{t.id}</small>
                    <button
                      className="sd-ticket-title"
                      onClick={() => setSelected(t.id)}
                    >
                      {t.title}
                    </button>
                  </td>
                  <td>{t.system}</td>
                  <td>
                    <span className={"sd-priority " + t.priority.toLowerCase()}>
                      {t.priority}
                    </span>
                  </td>
                  <td>{t.assignee || "Belum ditugaskan"}</td>
                  <td>
                    <select
                      aria-label={"Status " + t.id}
                      value={t.status}
                      disabled={allowed(t).length <= 1}
                      onChange={(e) =>
                        move(t.id, e.target.value as TicketStatus)
                      }
                    >
                      <Options values={allowed(t)} />
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!filtered.length && (
            <p className="sd-empty">Tidak ada tiket yang cocok.</p>
          )}
        </div>
      )}
      {ticket && (
        <DetailDrawer title="Detail tiket" onClose={() => setSelected("")}>
          <article className="sd-detail">
            <div className="sd-detail-top">
              <div>
                <span className="eyebrow">{ticket.id}</span>
                <h3>{ticket.title}</h3>
              </div>
              <button
                type="button"
                className="sd-secondary"
                onClick={() => setSelected("")}
              >
                Tutup detail
              </button>
            </div>
            <p>{ticket.description}</p>
            <dl className="sd-facts">
              <div>
                <dt>Pelapor</dt>
                <dd>
                  {ticket.reporter} · {ticket.reporterType}
                </dd>
              </div>
              <div>
                <dt>Unit / mitra</dt>
                <dd>{ticket.unit}</dd>
              </div>
              <div>
                <dt>Sistem / modul</dt>
                <dd>
                  {ticket.system} · {ticket.module || "—"}
                </dd>
              </div>
              <div>
                <dt>Kategori</dt>
                <dd>{ticket.category}</dd>
              </div>
              <div>
                <dt>Dampak</dt>
                <dd>{ticket.impact}</dd>
              </div>
              <div>
                <dt>Kejadian</dt>
                <dd>{formatSchedule(ticket.occurred)}</dd>
              </div>
              <div>
                <dt>Perangkat</dt>
                <dd>{ticket.device}</dd>
              </div>
              <div>
                <dt>Lampiran</dt>
                <dd>{ticket.attachment || "Tidak ada"}</dd>
              </div>
              <div>
                <dt>Kontak demo</dt>
                <dd>
                  {ticket.contact || "—"} · {ticket.email || "—"}
                </dd>
              </div>
              <div>
                <dt>Persetujuan WhatsApp</dt>
                <dd>{ticket.consent ? "Ya" : "Tidak"}</dd>
              </div>
            </dl>
            <div className="sd-fields">
              <Field label="Status">
                <select
                  value={ticket.status}
                  disabled={allowed(ticket).length <= 1}
                  onChange={(e) =>
                    move(ticket.id, e.target.value as TicketStatus)
                  }
                >
                  <Options values={allowed(ticket)} />
                </select>
              </Field>
              <Field label="Prioritas">
                <select
                  disabled={!canPriority}
                  value={ticket.priority}
                  onChange={(e) =>
                    onUpdate(ticket.id, {
                      priority: e.target.value as Priority,
                    })
                  }
                >
                  <Options values={priorities} />
                </select>
              </Field>
              <Field label="PIC / Tim IT">
                <select
                  disabled={!canAssign}
                  value={ticket.assigneeId}
                  onChange={(e) => onAssign(ticket.id, e.target.value)}
                >
                  <option value="">Belum ditugaskan</option>
                  {engineers.map((u) => (
                    <option value={u.id} key={u.id}>
                      {u.name}
                    </option>
                  ))}
                  {ticket.assigneeId &&
                    !engineers.some((u) => u.id === ticket.assigneeId) && (
                      <option value={ticket.assigneeId}>
                        {ticket.assignee} (tidak aktif)
                      </option>
                    )}
                </select>
              </Field>
            </div>
            <TicketHistory ticketId={ticket.id} activity={activity} />
            {canReply && ticket.status !== "Closed" && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const f = e.currentTarget;
                  const value = read(new FormData(f), "reply");
                  if (value) {
                    onReply(ticket.id, value);
                    f.reset();
                  }
                }}
              >
                <Field label="Balasan untuk pelapor">
                  <textarea name="reply" required rows={3} maxLength={1000} />
                </Field>
                <button className="sd-primary" type="submit">
                  Kirim balasan demo
                </button>
              </form>
            )}
          </article>
        </DetailDrawer>
      )}
    </section>
  );
}
