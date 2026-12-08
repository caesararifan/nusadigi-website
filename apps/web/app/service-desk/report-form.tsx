"use client";
import { useState, type FormEvent } from "react";
import { systems, createDemoId, type Ticket } from "./model";
import type { Role } from "./rbac";
import type { DemoUser } from "./workspace-model";
import { Field, Options, read } from "./form-ui";

const categories = [
  "Error / Bug",
  "Tidak dapat login",
  "Hak akses",
  "Data tidak sesuai",
  "Performa sistem",
  "Gangguan koneksi",
  "Permintaan fitur",
  "Bantuan penggunaan",
  "Lainnya",
];
const impacts = [
  "Satu pengguna",
  "Beberapa pengguna",
  "Operasional unit terganggu",
  "Sistem tidak dapat digunakan",
];
const units = [
  "NusaFarm",
  "NusaFeed",
  "NusaWaste",
  "NusaHub",
  "NusaResearch",
  "NusaAcademy",
  "NusaMeat",
  "NusaRich",
  "NusaDigi",
  "Lainnya",
];
export function ReportForm({
  onCreate,
  role,
  account,
}: {
  onCreate: (ticket: Ticket) => void;
  role: Role;
  account: DemoUser;
}) {
  const [type, setType] = useState<Ticket["reporterType"]>(
    role === "Mitra" ? "Mitra" : "Karyawan",
  );
  const [system, setSystem] = useState<string>(systems[0]);
  const [receipt, setReceipt] = useState("");
  const [error, setError] = useState("");
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const d = new FormData(form);
    const file = d.get("attachment");
    if (file instanceof File && file.size > 10 * 1024 * 1024) {
      setError("Lampiran maksimal 10 MB.");
      return;
    }
    if (
      file instanceof File &&
      file.size > 0 &&
      !["image/png", "image/jpeg", "application/pdf"].includes(file.type)
    ) {
      setError("Lampiran harus JPG, PNG, atau PDF.");
      return;
    }
    if (
      !read(d, "title") ||
      !read(d, "description") ||
      !read(d, "reporter") ||
      !read(d, "unit") ||
      (system === systems[systems.length - 1] && !read(d, "otherSystem"))
    ) {
      setError("Lengkapi seluruh informasi wajib.");
      return;
    }
    const id = createDemoId("TKT");
    onCreate({
      id,
      ownerId: account.id,
      assigneeId: "",
      title: read(d, "title"),
      system: system === systems[systems.length - 1] ? read(d, "otherSystem") : system,
      category: read(d, "category"),
      impact: read(d, "impact"),
      status: "Open",
      priority: "Belum ditinjau",
      assignee: "",
      description: read(d, "description"),
      reporter: account.name,
      reporterType: type,
      unit: read(d, "unit"),
      contact: read(d, "contact"),
      email: read(d, "email"),
      identity: read(d, "identity"),
      module: read(d, "module"),
      occurred: read(d, "occurred"),
      device: read(d, "device"),
      attachment: file instanceof File ? file.name : "",
      consent: d.has("consent"),
    });
    setReceipt(id);
    setError("");
    form.reset();
    setType(role === "Mitra" ? "Mitra" : "Karyawan");
    setSystem(systems[0]);
  }
  return (
    <section id="lapor" className="sd-section">
      <div className="sd-section-heading">
        <div>
          <h2>Pelaporan kendala</h2>
        </div>
        <p>
          Satu standar pelaporan untuk karyawan dan mitra. Gunakan data fiktif
          pada simulasi ini.
        </p>
      </div>
      <form className="sd-form" onSubmit={submit}>
        <fieldset>
          <legend>Informasi pelapor</legend>
          <div className="sd-fields">
            <div className="sd-field sd-wide">
              <span>Tipe pelapor</span>
              <div className="sd-toggle">
                {(role === "Mitra"
                  ? (["Mitra"] as const)
                  : role === "Karyawan"
                    ? (["Karyawan"] as const)
                    : (["Karyawan", "Mitra"] as const)
                ).map((t) => (
                  <button
                    type="button"
                    key={t}
                    aria-pressed={type === t}
                    onClick={() => setType(t)}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
            <Field label="Nama lengkap *">
              <input name="reporter" required value={account.name} readOnly />
            </Field>
            <Field
              label={
                type === "Karyawan"
                  ? "Nomor induk karyawan"
                  : "ID mitra (opsional)"
              }
            >
              <input
                name="identity"
                maxLength={50}
                placeholder="Nomor identitas demo"
              />
            </Field>
            <Field
              label={
                type === "Karyawan"
                  ? "Divisi / unit bisnis *"
                  : "Perusahaan / mitra *"
              }
            >
              {type === "Karyawan" ? (
                <select name="unit" required>
                  <option value="">Pilih unit</option>
                  <Options values={units} />
                </select>
              ) : (
                <input
                  name="unit"
                  required
                  maxLength={100}
                  placeholder="Nama perusahaan demo"
                />
              )}
            </Field>
            <Field label="Nomor WhatsApp *">
              <input
                name="contact"
                type="tel"
                required
                pattern="[+]?[0-9]{8,15}"
                placeholder="08xxxxxxxxxx"
              />
            </Field>
            <Field label="Email (opsional)">
              <input
                name="email"
                type="email"
                maxLength={150}
                placeholder="demo@example.com"
              />
            </Field>
          </div>
        </fieldset>
        <fieldset>
          <legend>Informasi kendala</legend>
          <div className="sd-fields">
            <Field label="Sistem *">
              <select
                name="system"
                value={system}
                onChange={(e) => setSystem(e.target.value)}
              >
                <Options values={systems} />
              </select>
            </Field>
            {system === systems[systems.length - 1] && (
              <Field label="Nama aplikasi *">
                <input name="otherSystem" required maxLength={100} />
              </Field>
            )}
            <Field label="Modul / fitur">
              <input
                name="module"
                maxLength={100}
                placeholder="Contoh: Pelaporan kendala"
              />
            </Field>
            <Field label="Kategori *">
              <select name="category">
                <Options values={categories} />
              </select>
            </Field>
            <Field label="Dampak kendala *">
              <select name="impact">
                <Options values={impacts} />
              </select>
            </Field>
            <Field label="Tanggal dan waktu kejadian (WIB) *">
              <input name="occurred" type="datetime-local" required />
            </Field>
            <Field label="Perangkat">
              <select name="device">
                <Options
                  values={[
                    "Laptop / komputer",
                    "Android",
                    "iPhone",
                    "Tablet",
                    "Lainnya",
                  ]}
                />
              </select>
            </Field>
            <Field wide label="Judul kendala *">
              <input
                name="title"
                required
                maxLength={150}
                placeholder="Ringkasan masalah"
              />
            </Field>
            <Field wide label="Deskripsi kendala *">
              <textarea
                name="description"
                required
                maxLength={3000}
                rows={5}
                placeholder="Langkah yang dilakukan, pesan error, hasil aktual dan hasil yang diharapkan."
              />
            </Field>
            <Field wide label="Lampiran bukti (opsional)">
              <input
                name="attachment"
                type="file"
                accept="image/png,image/jpeg,application/pdf"
              />
              <small>
                JPG, PNG atau PDF, maksimal 10 MB. Simulasi hanya mencatat nama
                file; tidak mengunggah isi file.
              </small>
            </Field>
          </div>
        </fieldset>
        <label className="sd-check">
          <input type="checkbox" name="consent" /> Bersedia dihubungi melalui
          WhatsApp terkait laporan ini.
        </label>
        <p className="sd-muted">
          Jangan masukkan kata sandi, token, data pribadi nyata atau dokumen
          rahasia.
        </p>
        {error && (
          <p role="alert" className="sd-error">
            {error}
          </p>
        )}
        <button className="sd-primary" type="submit">
          Buat tiket demo
        </button>
        {receipt && (
          <div className="sd-receipt" role="status">
            <strong>Tiket {receipt} dibuat di sesi demo.</strong>
            <p>
              Lihat tiket baru di ruang kerja. Tidak ada laporan yang dikirim ke
              server.
            </p>
            <a href="#tiket">Lihat tiket</a>
          </div>
        )}
      </form>
    </section>
  );
}
