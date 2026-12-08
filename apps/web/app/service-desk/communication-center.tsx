"use client";
import { formatSchedule } from "./model";
import { useState, type FormEvent } from "react";
import { createDemoId } from "./model";
import { Field, Heading, Options, read } from "./form-ui";
import {
  contactSystems,
  normalizePhone,
  importContacts,
  matchingContacts,
  type Contact,
  type ContactType,
  type Campaign,
  type MessageTemplate,
} from "./communication-model";

import { Pagination } from "./workspace-ui";

const csvExample =
  "nama,whatsapp,tipe,organisasi,sistem,persetujuan,aktif\nMitra contoh,+620000000099,Mitra,Perusahaan demo,NusaQu ERP,ya,ya";
function downloadCSV() {
  const url = URL.createObjectURL(
    new Blob([csvExample], { type: "text/csv;charset=utf-8" }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = "template-kontak-demo.csv";
  a.click();
  URL.revokeObjectURL(url);
}
export function ContactsCenter({
  contacts,
  canWrite,
  onSave,
  onImport,
}: {
  contacts: Contact[];
  canWrite: boolean;
  onSave: (c: Contact) => boolean;
  onImport: (c: Contact[]) => boolean;
}) {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [filter, setFilter] = useState("");
  const [system, setSystem] = useState("");
  const [editing, setEditing] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [csv, setCSV] = useState("");
  const [preview, setPreview] = useState<{
    added: Contact[];
    errors: string[];
  } | null>(null);
  const current = contacts.find((c) => c.id === editing);
  const shown = contacts.filter(
    (c) =>
      (!filter || c.type === filter) &&
      (!system || c.systems.includes(system)) &&
      (c.name + " " + c.organization + " " + c.phone)
        .toLowerCase()
        .includes(search.toLowerCase()),
  );
  const currentPage = Math.min(page, Math.max(1, Math.ceil(shown.length / 10)));
  const visible = shown.slice((currentPage - 1) * 10, currentPage * 10);
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const d = new FormData(e.currentTarget);
    const phone = normalizePhone(read(d, "phone"));
    const systems = d.getAll("systems").map(String);
    if (
      !phone ||
      !read(d, "name") ||
      !read(d, "organization") ||
      !systems.length
    ) {
      setError(
        "Lengkapi nama, nomor yang valid, organisasi, dan minimal satu sistem.",
      );
      return;
    }
    if (
      contacts.some(
        (c) => c.id !== current?.id && normalizePhone(c.phone) === phone,
      )
    ) {
      setError("Nomor WhatsApp sudah terdaftar.");
      return;
    }
    if (
      onSave({
        id: current?.id ?? createDemoId("CT"),
        name: read(d, "name"),
        phone,
        type: read(d, "type") as ContactType,
        organization: read(d, "organization"),
        systems,
        consent: d.has("consent"),
        active: d.has("active"),
      })
    ) {
      setEditing(null);
      setError("");
    }
  }
  return (
    <section id="kontak" className="sd-section">
      <Heading
        title="Contact Management"
        caption="Daftar penerima notifikasi, terpisah dari akun login. Mitra dapat menerima informasi tanpa memiliki akun NusaDigi."
      />
      <div className="sd-metrics">
        {[
          { label: "Total kontak", n: contacts.length },
          {
            label: "Mitra",
            n: contacts.filter((c) => c.type === "Mitra").length,
          },
          {
            label: "Karyawan",
            n: contacts.filter((c) => c.type === "Karyawan").length,
          },
          {
            label: "Aktif & opt-in",
            n: contacts.filter((c) => c.active && c.consent).length,
          },
        ].map((m) => (
          <div className="sd-metric" key={m.label}>
            <span>{m.label}</span>
            <strong>{m.n}</strong>
          </div>
        ))}
      </div>
      <div className="sd-board-tools">
        <Field label="Cari kontak">
          <input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Nama, perusahaan, nomor"
          />
        </Field>
        <Field label="Tipe">
          <select
            value={filter}
            onChange={(e) => {
              setFilter(e.target.value);
              setPage(1);
            }}
          >
            <option value="">Semua tipe</option>
            <Options values={["Mitra", "Karyawan"]} />
          </select>
        </Field>
        <Field label="Sistem">
          <select
            value={system}
            onChange={(e) => {
              setSystem(e.target.value);
              setPage(1);
            }}
          >
            <option value="">Semua sistem</option>
            <Options values={contactSystems} />
          </select>
        </Field>
        {canWrite && (
          <button
            className="sd-primary"
            onClick={() => {
              setEditing("new");
              setError("");
            }}
          >
            Tambah kontak
          </button>
        )}
      </div>
      <div className="sd-data-table">
        <div className="sd-table-scroll">
          <table className="sd-table sd-contacts-table">
            <thead>
              <tr>
                <th>Nama / Organisasi</th>
                <th>WhatsApp</th>
                <th>Tipe</th>
                <th>Sistem</th>
                <th>Status</th>
                {canWrite && <th>Aksi</th>}
              </tr>
            </thead>
            <tbody>
              {visible.map((c) => (
                <tr key={c.id}>
                  <td>
                    <strong>{c.name}</strong>
                    <small className="sd-cell-sub">{c.organization}</small>
                  </td>
                  <td className="sd-phone">{c.phone}</td>
                  <td>{c.type}</td>
                  <td>{c.systems.join(", ")}</td>
                  <td>
                    <span
                      className="sd-status"
                      data-status={
                        !c.active
                          ? "Nonaktif"
                          : c.consent
                            ? "Opt-in"
                            : "Belum opt-in"
                      }
                    >
                      {!c.active
                        ? "Nonaktif"
                        : c.consent
                          ? "Opt-in"
                          : "Belum opt-in"}
                    </span>
                  </td>
                  {canWrite && (
                    <td>
                      <button
                        className="sd-secondary"
                        onClick={() => {
                          setEditing(c.id);
                          setError("");
                        }}
                      >
                        Edit
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
          {!shown.length && (
            <p className="sd-empty">Tidak ada kontak yang cocok.</p>
          )}
        </div>
        <Pagination
          total={shown.length}
          page={currentPage}
          pageSize={10}
          onChange={setPage}
        />
      </div>
      {canWrite && editing !== null && (
        <form className="sd-form sd-edit-form" key={editing} onSubmit={submit}>
          <h3>{current ? "Edit kontak" : "Kontak baru"}</h3>
          <div className="sd-fields">
            <Field label="Nama *">
              <input
                name="name"
                required
                maxLength={100}
                defaultValue={current?.name}
              />
            </Field>
            <Field label="WhatsApp *">
              <input
                name="phone"
                type="tel"
                required
                maxLength={24}
                defaultValue={current?.phone}
                placeholder="+62... (nomor fiktif)"
              />
            </Field>
            <Field label="Tipe kontak">
              <select name="type" defaultValue={current?.type ?? "Mitra"}>
                <Options values={["Mitra", "Karyawan"]} />
              </select>
            </Field>
            <Field label="Perusahaan / unit *">
              <input
                name="organization"
                required
                maxLength={120}
                defaultValue={current?.organization}
              />
            </Field>
          </div>
          <fieldset className="sd-permission-group">
            <legend>Sistem yang digunakan *</legend>
            <div className="sd-role-checks">
              {contactSystems.map((s) => (
                <label key={s}>
                  <input
                    type="checkbox"
                    name="systems"
                    value={s}
                    defaultChecked={current?.systems.includes(s)}
                  />
                  {s}
                </label>
              ))}
            </div>
          </fieldset>
          <label className="sd-check">
            <input
              name="consent"
              type="checkbox"
              defaultChecked={current?.consent ?? false}
            />{" "}
            Persetujuan menerima WhatsApp sudah diberikan (simulasi)
          </label>
          <label className="sd-check">
            <input
              name="active"
              type="checkbox"
              defaultChecked={current?.active ?? true}
            />{" "}
            Kontak aktif
          </label>
          {error && (
            <p className="sd-error" role="alert">
              {error}
            </p>
          )}
          <div className="sd-actions">
            <button className="sd-primary">Simpan kontak</button>
            <button
              className="sd-secondary"
              type="button"
              onClick={() => setEditing(null)}
            >
              Batal
            </button>
          </div>
        </form>
      )}
      {canWrite && (
        <div className="sd-panel sd-edit-form">
          <h3>Import kontak massal</h3>
          <p className="sd-muted">
            Gunakan CSV hasil ekspor Excel. Kolom sistem dapat berisi beberapa
            nama yang dipisahkan tanda |. Gunakan data fiktif saja.
          </p>
          <button className="sd-secondary" onClick={downloadCSV}>
            Unduh template CSV
          </button>
          <div className="sd-edit-form">
            <Field label="Pilih file CSV (maksimum 1 MB)">
              <input
                type="file"
                accept=".csv,text/csv"
                onChange={async (e) => {
                  const f = e.target.files?.[0];
                  setPreview(null);
                  if (!f) return;
                  if (f.size > 1024 * 1024) {
                    setError("File melebihi 1 MB.");
                    return;
                  }
                  try {
                    setCSV(await f.text());
                    setError("");
                  } catch {
                    setError("File tidak dapat dibaca.");
                  }
                }}
              />
            </Field>
            <Field label="Isi CSV">
              <textarea
                rows={5}
                value={csv}
                onChange={(e) => {
                  setCSV(e.target.value);
                  setPreview(null);
                }}
                placeholder={csvExample}
              />
            </Field>
            <div className="sd-actions">
              <button
                className="sd-secondary"
                onClick={() => {
                  try {
                    setPreview(importContacts(csv, contacts));
                    setError("");
                  } catch (err) {
                    setError(
                      err instanceof Error ? err.message : "CSV tidak valid.",
                    );
                    setPreview(null);
                  }
                }}
              >
                Validasi import
              </button>
            </div>
            {error && !editing && (
              <p className="sd-error" role="alert">
                {error}
              </p>
            )}
            {preview && (
              <div className="sd-demo-note">
                <strong>
                  {preview.added.length} valid · {preview.errors.length} ditolak
                </strong>
                {preview.errors.slice(0, 20).map((err, i) => (
                  <p key={i}>{err}</p>
                ))}
                {preview.added.length > 0 && (
                  <button
                    className="sd-primary"
                    onClick={() => {
                      if (onImport(preview.added)) {
                        setPreview(null);
                        setCSV("");
                        setError("");
                      }
                    }}
                  >
                    Import kontak valid
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

export function TemplatesCenter({
  templates,
  canWrite,
  onSave,
}: {
  templates: MessageTemplate[];
  canWrite: boolean;
  onSave: (t: MessageTemplate) => void;
}) {
  const [editing, setEditing] = useState<string | null>(null);
  const current = templates.find((t) => t.id === editing);
  return (
    <section className="sd-section" id="template">
      <Heading
        title="Message Templates"
        caption="Template pesan teks. Persetujuan template dari Meta belum terhubung."
      />
      <div className="sd-panel sd-records">
        {templates.map((t) => (
          <div className="sd-record" key={t.id}>
            <span>
              <strong>{t.name}</strong>
              <small>{t.body.slice(0, 100)}...</small>
            </span>
            {canWrite && (
              <button className="sd-secondary" onClick={() => setEditing(t.id)}>
                Edit
              </button>
            )}
          </div>
        ))}
      </div>
      {canWrite && (
        <button
          className="sd-primary sd-edit-form"
          onClick={() => setEditing("new")}
        >
          Tambah template
        </button>
      )}
      {editing !== null && canWrite && (
        <form
          key={editing}
          className="sd-form sd-edit-form"
          onSubmit={(e) => {
            e.preventDefault();
            const d = new FormData(e.currentTarget);
            if (!read(d, "name") || !read(d, "body")) return;
            onSave({
              id: current?.id ?? createDemoId("TPL"),
              name: read(d, "name"),
              body: read(d, "body"),
            });
            setEditing(null);
          }}
        >
          <Field label="Nama template">
            <input
              name="name"
              required
              maxLength={100}
              defaultValue={current?.name}
            />
          </Field>
          <Field label="Pesan teks">
            <textarea
              name="body"
              required
              rows={12}
              maxLength={2000}
              defaultValue={current?.body}
            />
          </Field>
          <p className="sd-muted">
            Variabel:{" "}
            {
              "{{penerima}}, {{judul}}, {{sistem}}, {{mulai}}, {{selesai}}, {{dampak}}, {{status}}, {{deskripsi}}"
            }
          </p>
          <div className="sd-actions">
            <button className="sd-primary">Simpan template</button>
            <button
              type="button"
              className="sd-secondary"
              onClick={() => setEditing(null)}
            >
              Batal
            </button>
          </div>
        </form>
      )}
    </section>
  );
}

export function BlastCenter({
  maintenance,
  campaigns,
  contacts,
  canPrepare,
  canApprove,
  canDispatch,
  enabled,
  onSelect,
  onTransition,
}: {
  campaigns: Campaign[];
  maintenance: import("./model").Maintenance[];
  contacts: Contact[];
  canPrepare: boolean;
  canApprove: boolean;
  canDispatch: boolean;
  enabled: boolean;
  onSelect: (id: string, ids: string[]) => void;
  onTransition: (
    id: string,
    action: "submit" | "approve" | "dispatch" | "cancel",
  ) => void;
}) {
  const [selected, setSelected] = useState("");
  const [confirm, setConfirm] = useState(false);
  const schedule = new Map(maintenance.map((m) => [m.id, m]));
  const item = campaigns.find((c) => c.id === selected);
  const eligible = item
    ? matchingContacts(contacts, item.system, item.audience)
    : [];
  const targets = eligible.filter((c) => item?.recipientIds.includes(c.id));
  return (
    <section className="sd-section" id="blast">
      <Heading
        title="WhatsApp Blast"
        caption="Kampanye maintenance berupa pesan teks saja. Tidak ada tautan login untuk mitra dan tidak ada pengiriman nyata."
      />
      <div className="sd-panel sd-records">
        {campaigns.map((c) => (
          <button
            type="button"
            key={c.id}
            className="sd-record"
            onClick={() => {
              setSelected(c.id);
              setConfirm(false);
            }}
          >
            <span>
              <small>
                {c.reference} · {c.system}
              </small>
              <strong>{schedule.get(c.reference)?.title ?? c.event}</strong>
              {schedule.has(c.reference) && <small>{c.event} · {formatSchedule(schedule.get(c.reference)!.start)}</small>}
              <small>
                {c.audience} · {c.recipientIds.length} target
              </small>
            </span>
            <span className="sd-status">{c.state}</span>
          </button>
        ))}
        {!campaigns.length && (
          <p className="sd-muted">
            Belum ada kampanye. Setujui jadwal maintenance terlebih dahulu.
          </p>
        )}
      </div>
      {item && (
        <div className="sd-detail">
          <div className="sd-detail-top">
            <div>
              <span className="eyebrow">{item.id}</span>
              <h3>{schedule.get(item.reference)?.title ?? item.event}</h3>
            </div>
            <span className="sd-status">{item.state}</span>
          </div>
          <p>
            {item.system} · {item.audience}
          </p>
          <div className="sd-wa">
            <span className="eyebrow">Preview pesan WhatsApp</span>
            <pre>{item.message}</pre>
            <p className="sd-muted">
              Pesan teks, tanpa keharusan membuka portal.
            </p>
          </div>
          {item.state !== "Simulasi selesai" && item.state !== "Dibatalkan" && (
            <div className="sd-edit-form">
              <h3>Target penerima</h3>
              <p className="sd-muted">
                {targets.length} dipilih dari {eligible.length} kontak aktif,
                opt-in, sesuai sistem dan tipe penerima.
              </p>
              {item.state === "Draft" && canPrepare && (
                <div className="sd-actions">
                  <button
                    className="sd-secondary"
                    onClick={() =>
                      onSelect(
                        item.id,
                        eligible.map((c) => c.id),
                      )
                    }
                  >
                    Pilih semua yang memenuhi syarat
                  </button>
                  <button
                    className="sd-secondary"
                    onClick={() => onSelect(item.id, [])}
                  >
                    Kosongkan pilihan
                  </button>
                </div>
              )}
              <div className="sd-role-checks">
                {eligible.map((c) => (
                  <label key={c.id}>
                    <input
                      type="checkbox"
                      disabled={!canPrepare || item.state !== "Draft"}
                      checked={item.recipientIds.includes(c.id)}
                      onChange={(e) =>
                        onSelect(
                          item.id,
                          e.target.checked
                            ? [...item.recipientIds, c.id]
                            : item.recipientIds.filter((id) => id !== c.id),
                        )
                      }
                    />
                    <span>
                      {c.name}
                      <br />
                      <small>
                        {c.organization} · {c.phone}
                      </small>
                    </span>
                  </label>
                ))}
              </div>
            </div>
          )}
          <div className="sd-actions">
            {item.state === "Draft" && canPrepare && (
              <button
                className="sd-primary"
                disabled={!targets.length}
                onClick={() => onTransition(item.id, "submit")}
              >
                Ajukan persetujuan blast
              </button>
            )}
            {item.state === "Menunggu persetujuan" && canApprove && (
              <button
                className="sd-primary"
                disabled={!targets.length}
                onClick={() => onTransition(item.id, "approve")}
              >
                Setujui blast
              </button>
            )}
            {item.state === "Disetujui" && canDispatch && (
              <button
                className="sd-primary"
                disabled={!enabled || !targets.length}
                onClick={() => setConfirm(true)}
              >
                Jalankan simulasi blast
              </button>
            )}
            {["Draft", "Menunggu persetujuan", "Disetujui"].includes(
              item.state,
            ) &&
              canApprove && (
                <button
                  className="sd-secondary"
                  onClick={() => onTransition(item.id, "cancel")}
                >
                  Batalkan kampanye
                </button>
              )}
          </div>
          {item.state === "Disetujui" && !enabled && (
            <p className="sd-muted">
              Super Admin perlu mengaktifkan simulasi di menu Integrasi terlebih
              dahulu.
            </p>
          )}
          {confirm && item.state === "Disetujui" && (
            <div className="sd-demo-note">
              <strong>
                Konfirmasi simulasi untuk {targets.length} penerima
              </strong>
              <p>
                Tidak ada pesan sungguhan yang dikirim. Hasil berhasil/gagal
                hanya contoh untuk review.
              </p>
              <div className="sd-actions">
                <button
                  className="sd-primary"
                  onClick={() => {
                    onTransition(item.id, "dispatch");
                    setConfirm(false);
                  }}
                >
                  Konfirmasi simulasi
                </button>
                <button
                  className="sd-secondary"
                  onClick={() => setConfirm(false)}
                >
                  Batal
                </button>
              </div>
            </div>
          )}
          {item.recipients.length > 0 && (
            <div className="sd-edit-form">
              <h3>Riwayat hasil simulasi</h3>
              <p className="sd-muted">
                {
                  item.recipients.filter((r) => r.state === "Simulasi berhasil")
                    .length
                }{" "}
                berhasil ·{" "}
                {
                  item.recipients.filter((r) => r.state === "Simulasi gagal")
                    .length
                }{" "}
                gagal ·{" "}
                {item.recipients.filter((r) => r.state === "Dilewati").length}{" "}
                dilewati
              </p>
              <div className="sd-records">
                {item.recipients.map((r) => (
                  <div className="sd-record" key={r.id}>
                    <span>
                      <strong>{r.name}</strong>
                      <small>
                        {r.phone} {r.reason ? "· " + r.reason : ""}
                      </small>
                    </span>
                    <span className="sd-status">{r.state}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
