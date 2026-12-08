"use client";
import { useState } from "react";
import { createDemoId } from "./model";
import type { Project, DemoUser } from "./workspace-model";
import { Field, Heading, Options, read } from "./form-ui";

const projectStages = [
  "Rencana",
  "Dalam pengembangan",
  "Pengujian",
  "Tersedia",
  "Pemeliharaan",
  "Selesai",
];
export function ProjectsCenter({
  projects,
  onSave,
  canCreate,
  canEdit,
  engineers,
}: {
  projects: Project[];
  onSave: (project: Project) => void;
  canCreate: boolean;
  canEdit: (p: Project) => boolean;
  engineers: DemoUser[];
}) {
  const [editing, setEditing] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("");
  const current = projects.find((p) => p.id === editing);
  return (
    <section className="sd-section" id="proyek">
      <Heading
        title="Project Center"
        caption="Katalog proyek, progres, dan rencana tindak lanjut. Angka progres di bawah adalah contoh, bukan penilaian proyek aktual."
      />
      <div className="sd-board-tools">
        <Field label="Cari proyek">
          <input value={search} onChange={(e) => setSearch(e.target.value)} />
        </Field>
        <Field label="Tahap">
          <select value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option value="">Semua tahap</option>
            <Options values={projectStages} />
          </select>
        </Field>
        {canCreate && (
          <button className="sd-primary" onClick={() => setEditing("new")}>
            Tambah proyek demo
          </button>
        )}
      </div>
      <div className="sd-panel sd-records">
        {projects
          .filter(
            (p) =>
              (!filter || p.stage === filter) &&
              p.name.toLowerCase().includes(search.toLowerCase()),
          )
          .map((p) => (
            <div className="sd-project" key={p.id}>
              <div>
                <small>{p.id}</small>
                <h3>{p.name}</h3>
                <p>{p.description}</p>
                <small>
                  {p.owner} · {p.stage}
                </small>
                <p>
                  <strong>Berikutnya:</strong> {p.next || "Belum ditentukan"}
                </p>
              </div>
              <div>
                <div className="sd-progress-label">
                  <span>Progres demo</span>
                  <strong>{p.progress}%</strong>
                </div>
                <div className="sd-bar">
                  <div style={{ width: p.progress + "%" }} />
                </div>
                {canEdit(p) && (
                  <button
                    className="sd-secondary"
                    onClick={() => setEditing(p.id)}
                  >
                    Edit proyek
                  </button>
                )}
              </div>
            </div>
          ))}
      </div>
      {editing !== null && (current ? canEdit(current) : canCreate) && (
        <form
          key={editing}
          className="sd-form sd-edit-form"
          onSubmit={(e) => {
            e.preventDefault();
            const d = new FormData(e.currentTarget);
            const name = read(d, "name");
            if (!name) return;
            onSave({
              id: current?.id ?? createDemoId("PRJ"),
              name,
              ownerId: canCreate
                ? read(d, "ownerId")
                : (current?.ownerId ?? ""),
              owner: canCreate
                ? (engineers.find((u) => u.id === read(d, "ownerId"))?.name ??
                  "Belum ditugaskan")
                : (current?.owner ?? "Belum ditugaskan"),
              description: read(d, "description"),
              stage: read(d, "stage"),
              progress: Math.max(0, Math.min(100, Number(read(d, "progress")))),
              next: read(d, "next"),
            });
            setEditing(null);
          }}
        >
          <h3>{current ? "Edit proyek" : "Proyek baru"}</h3>
          <div className="sd-fields">
            <Field label="Nama proyek *">
              <input
                name="name"
                required
                maxLength={100}
                defaultValue={current?.name}
              />
            </Field>
            <Field label="PIC">
              <select
                name="ownerId"
                disabled={!canCreate}
                defaultValue={current?.ownerId ?? ""}
              >
                <option value="">Belum ditugaskan</option>
                {engineers.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Tahap">
              <select name="stage" defaultValue={current?.stage ?? "Rencana"}>
                <Options values={projectStages} />
              </select>
            </Field>
            <Field label="Progres demo (%)">
              <input
                name="progress"
                type="number"
                min={0}
                max={100}
                required
                defaultValue={current?.progress ?? 0}
              />
            </Field>
            <Field wide label="Deskripsi">
              <textarea
                name="description"
                rows={3}
                maxLength={1000}
                defaultValue={current?.description}
              />
            </Field>
            <Field wide label="Langkah berikutnya">
              <input name="next" maxLength={150} defaultValue={current?.next} />
            </Field>
          </div>
          <div className="sd-actions">
            <button className="sd-primary" type="submit">
              Simpan proyek demo
            </button>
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
    </section>
  );
}
