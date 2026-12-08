"use client";
import { useState } from "react";
import type { Ticket } from "./model";
import type { Activity } from "./workspace-model";
import { Field, Heading, read } from "./form-ui";

const nextStep: Record<Ticket["status"], string> = {
  Open: "Menunggu pemeriksaan IT Support",
  Assigned: "Menunggu penanganan petugas",
  "In Progress": "Sedang ditangani petugas",
  "Waiting for Information": "Periksa permintaan informasi dari petugas",
  Resolved: "Periksa hasil dan konfirmasi penyelesaian",
  Closed: "Tiket telah ditutup",
};

export function TicketHistory({
  ticketId,
  activity,
}: {
  ticketId: string;
  activity: Activity[];
}) {
  const rows = activity.filter((a) => a.ticketId === ticketId);
  return (
    <div className="sd-history">
      <h4>Riwayat aktivitas</h4>
      {rows.length ? (
        rows.map((a) => (
          <div key={a.id}>
            <strong>{a.actor}</strong>
            <span>{a.time}</span>
            <p>{a.text}</p>
          </div>
        ))
      ) : (
        <p className="sd-muted">Belum ada aktivitas pada sesi ini.</p>
      )}
    </div>
  );
}
export function Tracker({
  tickets,
  activity,
  onReply,
  onClose,
  canReply,
  canClose,
}: {
  tickets: Ticket[];
  activity: Activity[];
  onReply: (id: string, text: string) => void;
  onClose: (id: string) => void;
  canReply: boolean;
  canClose: boolean;
}) {
  const [selected, setSelected] = useState("");
  const [search, setSearch] = useState("");
  const ticket = tickets.find((t) => t.id === selected);
  return (
    <section id="tiket" className="sd-section">
      <Heading
        title="Tiket saya"
        caption="Lihat perkembangan laporan milik akun demo yang sedang dipilih."
      />
      <div className="sd-panel">
        <Field label="Cari tiket">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Nomor atau judul"
          />
        </Field>
        <div className="sd-records">
          {tickets
            .filter((t) =>
              (t.id + " " + t.title)
                .toLowerCase()
                .includes(search.toLowerCase()),
            )
            .map((t) => (
              <button
                type="button"
                className="sd-record"
                key={t.id}
                onClick={() => setSelected(t.id)}
              >
                <span>
                  <small>{t.id}</small>
                  <strong>{t.title}</strong>
                  <small>{t.system} · {nextStep[t.status]}</small>
                  <small>Pembaruan terakhir: {activity.find((a) => a.ticketId === t.id)?.time ?? "Belum tercatat"}</small>
                </span>
                <span className="sd-status">{t.status}</span>
              </button>
            ))}
          {!tickets.length && (
            <p className="sd-muted">Belum ada tiket untuk peran demo ini.</p>
          )}
        </div>
      </div>
      {ticket && (
        <article className="sd-detail">
          <div className="sd-detail-top">
            <div>
              <span className="eyebrow">{ticket.id}</span>
              <h3>{ticket.title}</h3>
            </div>
            <span className="sd-status">{ticket.status}</span>
          </div>
          <p>{ticket.description}</p>
          <p className="sd-muted">
            PIC: {ticket.assignee || "Belum ditugaskan"} · {ticket.priority}
          </p>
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
              <Field label="Informasi tambahan">
                <textarea name="reply" required maxLength={1000} rows={3} />
              </Field>
              <button className="sd-primary" type="submit">
                Kirim balasan demo
              </button>
            </form>
          )}
          {canClose && ticket.status === "Resolved" && (
            <button className="sd-secondary" onClick={() => onClose(ticket.id)}>
              Konfirmasi selesai
            </button>
          )}
        </article>
      )}
    </section>
  );
}
