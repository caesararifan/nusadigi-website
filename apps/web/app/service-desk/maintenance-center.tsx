"use client";
import { useState, type FormEvent } from "react";
import {
  systems,
  createDemoId,
  formatSchedule,
  type Maintenance,
  type MaintenanceStatus,
} from "./model";
import { maintenanceTransitions } from "./rbac";
import { Field, Options, read, Heading } from "./form-ui";

export function MaintenanceCenter({
  items,
  onCreate,
  onUpdate,
  canCreate,
  canUpdate,
  canApprove,
}: {
  items: Maintenance[];
  onCreate: (m: Maintenance) => void;
  onUpdate: (id: string, status: MaintenanceStatus) => void;
  canCreate: boolean;
  canUpdate: boolean;
  canApprove: boolean;
}) {
  const [selected, setSelected] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const current = items.find((item) => item.id === selected);
  const published = items.filter((item) =>
    ["Terjadwal", "Sedang berlangsung", "Verifikasi layanan"].includes(
      item.status,
    ),
  );
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const d = new FormData(form);
    if (read(d, "end") <= read(d, "start")) {
      setError("Waktu selesai harus setelah waktu mulai.");
      return;
    }
    if (!read(d, "title") || !read(d, "pic") || !read(d, "description")) {
      setError("Lengkapi judul, PIC, dan deskripsi.");
      return;
    }
    const item: Maintenance = {
      id: createDemoId("MNT"),
      title: read(d, "title"),
      system: read(d, "system"),
      kind: read(d, "kind"),
      start: read(d, "start"),
      end: read(d, "end"),
      impact: read(d, "impact"),
      audience: read(d, "audience"),
      pic: read(d, "pic"),
      description: read(d, "description"),
      status: "Draft",
    };
    onCreate(item);
    setSelected(item.id);
    setError("");
    setNotice("Draft maintenance dibuat.");
    form.reset();
  }
  function allowed(status: MaintenanceStatus) {
    return maintenanceTransitions(status, canUpdate, canApprove);
  }
  function update(id: string, status: MaintenanceStatus) {
    const item = items.find((m) => m.id === id);
    if (!item || !allowed(item.status).includes(status)) return;
    onUpdate(id, status);
    setNotice(
      "Status maintenance demo diperbarui. Tidak ada WhatsApp yang dikirim.",
    );
  }
  const message = current
    ? "INFORMASI MAINTENANCE NUSADIGI\n\nTiket: " +
      current.id +
      "\nSistem: " +
      current.system +
      "\nKegiatan: " +
      current.title +
      "\nMulai: " +
      formatSchedule(current.start) +
      "\nEstimasi selesai: " +
      formatSchedule(current.end) +
      "\nDampak: " +
      current.impact +
      "\nStatus: " +
      current.status +
      "\n\n" +
      current.description +
      "\n\nNusaDigi — Technology & Digital Engineering"
    : "";
  return (
    <section id="maintenance" className="sd-section">
      <div className="sd-section-heading">
        <div>
          <h2>Informasi pemeliharaan</h2>
        </div>
        <p>
          Buat tiket maintenance, simulasi publikasi ticker, dan tinjau pesan
          WhatsApp sebelum integrasi resmi.
        </p>
      </div>
      <div className="sd-ticker" aria-live="polite">
        <strong>Preview ticker</strong>
        {published.length ? (
          published.map((item) => (
            <p key={item.id}>
              {item.system} · {item.title} · {formatSchedule(item.start)} –{" "}
              {formatSchedule(item.end)} · {item.status}
            </p>
          ))
        ) : (
          <p>
            Belum ada pengumuman demo yang dipublikasikan. Ini bukan status
            layanan langsung.
          </p>
        )}
      </div>
      <div className="sd-maint-grid">
        {canCreate && (
          <form className="sd-form" onSubmit={submit}>
            <fieldset>
              <legend>Buat tiket maintenance</legend>
              <div className="sd-fields">
                <Field wide label="Judul kegiatan *">
                  <input name="title" required maxLength={150} />
                </Field>
                <Field label="Sistem *">
                  <select name="system">
                    <Options values={systems.slice(0, 3)} />
                  </select>
                </Field>
                <Field label="Jenis maintenance">
                  <select name="kind">
                    <Options values={["Terjadwal", "Darurat"]} />
                  </select>
                </Field>
                <Field label="Mulai (WIB) *">
                  <input name="start" type="datetime-local" required />
                </Field>
                <Field label="Estimasi selesai (WIB) *">
                  <input name="end" type="datetime-local" required />
                </Field>
                <Field label="Dampak layanan">
                  <select name="impact">
                    <Options
                      values={[
                        "Tidak ada downtime",
                        "Gangguan sebagian",
                        "Sistem tidak dapat diakses",
                      ]}
                    />
                  </select>
                </Field>
                <Field label="Penerima notifikasi">
                  <select name="audience">
                    <Options
                      values={[
                        "Karyawan terdampak",
                        "Mitra terdampak",
                        "Karyawan dan mitra terdampak",
                      ]}
                    />
                  </select>
                </Field>
                <Field wide label="PIC *">
                  <input name="pic" required maxLength={100} />
                </Field>
                <Field wide label="Deskripsi *">
                  <textarea
                    name="description"
                    required
                    maxLength={2000}
                    rows={4}
                  />
                </Field>
              </div>
            </fieldset>
            {error && (
              <p className="sd-error" role="alert">
                {error}
              </p>
            )}
            <button className="sd-primary" type="submit">
              Buat draft maintenance
            </button>
          </form>
        )}
        <div className="sd-maint-list">
          <h3>Daftar maintenance demo</h3>
          {!items.length && (
            <p className="sd-muted">
              Belum ada tiket maintenance. Buat draft untuk mencoba alurnya.
            </p>
          )}
          {items.map((item) => (
            <article className="sd-maint-item" key={item.id}>
              <span className="sd-ticket-id">{item.id}</span>
              <button
                className="sd-ticket-title"
                onClick={() => setSelected(item.id)}
                type="button"
              >
                {item.title}
              </button>
              <p>
                {item.system} · {item.kind}
              </p>
              <p>
                {formatSchedule(item.start)} – {formatSchedule(item.end)}
              </p>
              <Field label="Status maintenance">
                <select
                  value={item.status}
                  disabled={allowed(item.status).length <= 1}
                  onChange={(e) =>
                    update(item.id, e.target.value as MaintenanceStatus)
                  }
                >
                  <Options values={allowed(item.status)} />
                </select>
              </Field>
              <button
                type="button"
                className="sd-secondary"
                onClick={() => setSelected(item.id)}
              >
                Preview WhatsApp
              </button>
            </article>
          ))}
          <p role="status" className="sd-muted">
            {notice}
          </p>
          {current && (
            <div className="sd-wa">
              <span className="eyebrow">WhatsApp · Simulasi</span>
              <h3>Preview pesan</h3>
              <p className="sd-muted">
                Penerima: {current.audience}. Tidak ada pengiriman aktual.
              </p>
              <pre>{message}</pre>
              <button
                className="sd-secondary"
                type="button"
                onClick={() => {
                  if (!navigator.clipboard) {
                    setNotice("Clipboard tidak tersedia pada browser ini.");
                    return;
                  }
                  void navigator.clipboard.writeText(message).then(
                    () => setNotice("Pesan demo disalin."),
                    () => setNotice("Tidak dapat menyalin pesan."),
                  );
                }}
              >
                Salin pesan
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export function PublicMaintenance({ items }: { items: Maintenance[] }) {
  const published = items.filter(
    (m) => !["Draft", "Menunggu persetujuan"].includes(m.status),
  );
  return (
    <section id="maintenance" className="sd-section">
      <Heading
        title="Informasi maintenance"
        caption="Preview informasi yang akan dilihat pengguna, bukan status sistem secara langsung."
      />
      <div className="sd-panel sd-records">
        {published.map((m) => (
          <div className="sd-record" key={m.id}>
            <span>
              <small>
                {m.id} · {m.system}
              </small>
              <strong>{m.title}</strong>
              <small>
                {formatSchedule(m.start)} – {formatSchedule(m.end)}
              </small>
              <p>
                {m.impact} · {m.description}
              </p>
            </span>
            <span className="sd-status">{m.status}</span>
          </div>
        ))}
        {!published.length && (
          <p className="sd-muted">Belum ada pengumuman maintenance demo.</p>
        )}
      </div>
    </section>
  );
}
