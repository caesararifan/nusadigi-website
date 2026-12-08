"use client";
import { useState } from "react";
import { createDemoId } from "./model";
import type { Document, Project } from "./workspace-model";
import { Field, Heading, Options, read } from "./form-ui";

export function DocsCenter({
  documents,
  projects,
  canWrite,
  canPublish,
  canReadInternal,
  canReadPublic,
  onSave,
}: {
  documents: Document[];
  projects: Project[];
  canWrite: boolean;
  canPublish: boolean;
  canReadInternal: boolean;
  canReadPublic: boolean;
  onSave: (d: Document) => void;
}) {
  const staff = canWrite;
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState("");
  const [editing, setEditing] = useState<string | null>(null);
  const visible = documents.filter(
    (d) =>
      canReadInternal ||
      (canReadPublic &&
        d.status === "Published" &&
        d.access === "Semua pengguna"),
  );
  const current = visible.find((d) => d.id === selected);
  const draft = documents.find((d) => d.id === editing);
  return (
    <section className="sd-section" id="dokumentasi">
      <Heading
        title="Documentation Center"
        caption="Panduan penggunaan, catatan perubahan, dan dokumentasi proyek. Dokumen pada prototype ini hanya contoh teks."
      />
      <div className="sd-board-tools">
        <Field label="Cari dokumentasi">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Judul, proyek, atau kategori"
          />
        </Field>
        {staff && (
          <button className="sd-primary" onClick={() => setEditing("new")}>
            Tambah dokumen demo
          </button>
        )}
      </div>
      <div className="sd-panel sd-records">
        {visible
          .filter((d) =>
            (d.title + " " + d.project + " " + d.kind)
              .toLowerCase()
              .includes(search.toLowerCase()),
          )
          .map((d) => (
            <div key={d.id} className="sd-record">
              <button
                type="button"
                className="sd-ticket-title"
                onClick={() => setSelected(d.id)}
              >
                <small>
                  {d.project} · {d.kind}
                </small>
                <strong>{d.title}</strong>
                <small>
                  Versi {d.version} · {d.access}
                </small>
              </button>
              <span className="sd-status">{d.status}</span>
              {staff && (
                <button
                  className="sd-secondary"
                  onClick={() => setEditing(d.id)}
                >
                  Edit
                </button>
              )}
            </div>
          ))}
      </div>
      {current && (
        <article className="sd-detail">
          <div className="sd-detail-top">
            <h3>{current.title}</h3>
            <button className="sd-secondary" onClick={() => setSelected("")}>
              Tutup dokumen
            </button>
          </div>
          <p className="sd-muted">
            {current.project} · Versi {current.version} · {current.access}
          </p>
          <p>{current.content}</p>
        </article>
      )}
      {staff && editing !== null && (
        <form
          key={editing}
          className="sd-form sd-edit-form"
          onSubmit={(e) => {
            e.preventDefault();
            const d = new FormData(e.currentTarget);
            if (!read(d, "title") || !read(d, "content")) return;
            onSave({
              id: draft?.id ?? createDemoId("DOC"),
              title: read(d, "title"),
              project: read(d, "project"),
              kind: read(d, "kind"),
              version: read(d, "version"),
              access: read(d, "access"),
              status: canPublish ? read(d, "status") : "Draft",
              content: read(d, "content"),
            });
            setEditing(null);
          }}
        >
          <h3>{draft ? "Edit dokumen" : "Dokumen baru"}</h3>
          <div className="sd-fields">
            <Field label="Judul *">
              <input
                name="title"
                required
                maxLength={150}
                defaultValue={draft?.title}
              />
            </Field>
            <Field label="Proyek">
              <select name="project" defaultValue={draft?.project}>
                <Options
                  values={[
                    ...new Set([
                      ...projects.map((p) => p.name),
                      ...(draft ? [draft.project] : []),
                    ]),
                  ]}
                />
              </select>
            </Field>
            <Field label="Kategori">
              <select name="kind" defaultValue={draft?.kind}>
                <Options
                  values={[
                    "Panduan pengguna",
                    "Dokumentasi teknis",
                    "Changelog",
                    "SOP",
                  ]}
                />
              </select>
            </Field>
            <Field label="Versi *">
              <input
                name="version"
                required
                maxLength={20}
                defaultValue={draft?.version ?? "0.1"}
              />
            </Field>
            <Field label="Akses">
              <select
                name="access"
                defaultValue={draft?.access ?? "Tim internal"}
              >
                <Options values={["Semua pengguna", "Tim internal"]} />
              </select>
            </Field>
            <Field label="Publikasi">
              <select
                name="status"
                disabled={!canPublish}
                defaultValue={canPublish ? (draft?.status ?? "Draft") : "Draft"}
              >
                <Options values={["Draft", "Published"]} />
              </select>
            </Field>
            <Field wide label="Isi dokumen demo *">
              <textarea
                name="content"
                required
                rows={6}
                maxLength={6000}
                defaultValue={draft?.content}
              />
            </Field>
          </div>
          <div className="sd-actions">
            <button className="sd-primary" type="submit">
              Simpan dokumen demo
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
