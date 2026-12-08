import { useState, type FormEvent } from "react";
import { Field, Heading, read } from "./form-ui";
import type {
  DemoUser,
  Activity,
  IntegrationSettings,
} from "./workspace-model";
import { createDemoId } from "./model";
import {
  roleList,
  roleDescriptions,
  permissionGroups,
  initialPermissions,
  type Role,
  type Permission,
  type PermissionMatrix,
} from "./rbac";

function RoleChoices({
  roles,
  onChange,
}: {
  roles: Role[];
  onChange: (roles: Role[]) => void;
}) {
  return (
    <div className="sd-role-checks">
      {roleList.map((r) => (
        <label key={r}>
          <input
            type="checkbox"
            checked={roles.includes(r)}
            onChange={(e) =>
              onChange(
                e.target.checked ? [...roles, r] : roles.filter((x) => x !== r),
              )
            }
          />
          {r}
        </label>
      ))}
    </div>
  );
}

export function AdminCenter({
  users,
  matrix,
  canUsers,
  canRoles,
  onSave,
  onPermissions,
  onReset,
}: {
  users: DemoUser[];
  matrix: PermissionMatrix;
  canUsers: boolean;
  canRoles: boolean;
  onSave: (u: DemoUser) => void;
  onPermissions: (r: Role, p: Permission[]) => void;
  onReset: () => void;
}) {
  const [editing, setEditing] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [roles, setRoles] = useState<Role[]>(["Karyawan"]);
  const [active, setActive] = useState(true);
  const [selectedRole, setSelectedRole] = useState<Role>("IT Manager");
  const [confirm, setConfirm] = useState(false);
  const [notice, setNotice] = useState("");
  function open(u?: DemoUser) {
    setEditing(u?.id ?? "new");
    setName(u?.name ?? "");
    setRoles(u?.roles ?? ["Karyawan"]);
    setActive(u?.active ?? true);
    setNotice("");
  }
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!name.trim() || !roles.length) {
      setNotice("Nama dan minimal satu role wajib diisi.");
      return;
    }
    onSave({
      id: editing === "new" ? createDemoId("USR") : editing!,
      name: name.trim(),
      roles,
      active,
    });
    setEditing(null);
    setNotice("Data akun demo disimpan.");
  }
  const selected = matrix[selectedRole];
  return (
    <section className="sd-section" id="admin">
      <Heading
        title="Access Management"
        caption="Kelola akun, multi-role, dan permission. Role aktif dipilih per sesi review; role lain pada akun yang sama tidak otomatis digabung."
      />
      {canUsers && (
        <div className="sd-panel">
          <div className="sd-detail-top">
            <h3>Pengguna demo</h3>
            <button className="sd-primary" onClick={() => open()}>
              Tambah akun demo
            </button>
          </div>
          <div className="sd-records">
            {users.map((u) => (
              <div className="sd-record" key={u.id}>
                <span>
                  <small>{u.id}</small>
                  <strong>{u.name}</strong>
                  <small>{u.roles.join(" · ")}</small>
                </span>
                <span className="sd-status">
                  {u.active ? "Aktif" : "Nonaktif"}
                </span>
                <button
                  className="sd-secondary"
                  disabled={u.id === "USR-DEMO-004"}
                  onClick={() => open(u)}
                >
                  Edit akun
                </button>
              </div>
            ))}
          </div>
          {editing && (
            <form className="sd-edit-form" onSubmit={submit}>
              <h3>{editing === "new" ? "Akun baru" : "Edit akun"}</h3>
              <div className="sd-fields">
                <Field label="Nama akun *">
                  <input
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    maxLength={100}
                  />
                </Field>
                <Field label="Status">
                  <select
                    value={active ? "Aktif" : "Nonaktif"}
                    onChange={(e) => setActive(e.target.value === "Aktif")}
                  >
                    <option>Aktif</option>
                    <option>Nonaktif</option>
                  </select>
                </Field>
              </div>
              <h4 className="sd-rbac-label">Role akun</h4>
              <RoleChoices roles={roles} onChange={setRoles} />
              <div className="sd-actions">
                <button className="sd-primary" type="submit">
                  Simpan akun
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
          <p role="status" className="sd-muted">
            {notice}
          </p>
          <p className="sd-muted">
            Akun Super Admin bawaan dilindungi dari perubahan atau deaktivasi
            dalam prototype.
          </p>
        </div>
      )}
      {canRoles && (
        <>
          <div className="sd-panel sd-edit-form">
            <h3>Role & permission</h3>
            <div className="sd-board-tools">
              <Field label="Role yang diatur">
                <select
                  value={selectedRole}
                  onChange={(e) => setSelectedRole(e.target.value as Role)}
                >
                  {roleList.map((r) => (
                    <option key={r}>{r}</option>
                  ))}
                </select>
              </Field>
              <span className="sd-status">{selected.length} permission</span>
            </div>
            <p className="sd-muted">
              {roleDescriptions[selectedRole]} Perubahan langsung berlaku pada
              simulasi role tersebut.
            </p>
            {selectedRole === "Super Admin" && (
              <p className="sd-muted">
                Permission Super Admin dikunci agar akses administrasi tidak
                hilang.
              </p>
            )}
            {permissionGroups.map((group) => (
              <fieldset className="sd-permission-group" key={group.label}>
                <legend>{group.label}</legend>
                {group.items.map(([p, label]) => (
                  <label className="sd-permission-row" key={p}>
                    <input
                      type="checkbox"
                      disabled={selectedRole === "Super Admin"}
                      checked={selected.includes(p)}
                      onChange={(e) =>
                        onPermissions(
                          selectedRole,
                          e.target.checked
                            ? [...selected, p]
                            : selected.filter((x) => x !== p),
                        )
                      }
                    />
                    <span>
                      <strong>{label}</strong>
                      <small>{p}</small>
                    </span>
                  </label>
                ))}
              </fieldset>
            ))}
            <button
              className="sd-secondary"
              disabled={selectedRole === "Super Admin"}
              onClick={() =>
                onPermissions(selectedRole, [
                  ...initialPermissions[selectedRole],
                ])
              }
            >
              Kembalikan default role
            </button>
          </div>
          <div className="sd-panel sd-edit-form">
            <h3>Matriks permission aktif</h3>
            <div className="sd-table-scroll">
              <table className="sd-table sd-rbac-table">
                <thead>
                  <tr>
                    <th>Permission</th>
                    {roleList.map((r) => (
                      <th key={r}>{r}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {permissionGroups.flatMap((g) =>
                    g.items.map(([p, label]) => (
                      <tr key={p}>
                        <th>{label}</th>
                        {roleList.map((r) => (
                          <td key={r}>{matrix[r].includes(p) ? "Ya" : "—"}</td>
                        ))}
                      </tr>
                    )),
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
      <div className="sd-panel sd-edit-form">
        <h3>Reset sesi review</h3>
        <p className="sd-muted">
          Mengembalikan semua data dan permission simulasi ke kondisi awal.
        </p>
        {confirm ? (
          <div className="sd-actions">
            <button
              className="sd-primary"
              onClick={() => {
                onReset();
                setConfirm(false);
              }}
            >
              Konfirmasi reset
            </button>
            <button className="sd-secondary" onClick={() => setConfirm(false)}>
              Batal
            </button>
          </div>
        ) : (
          <button className="sd-secondary" onClick={() => setConfirm(true)}>
            Reset data demo
          </button>
        )}
      </div>
    </section>
  );
}

export function AuditCenter({ activity }: { activity: Activity[] }) {
  const [query, setQuery] = useState("");
  const visible = activity.filter((a) =>
    (a.actor + " " + a.ticketId + " " + a.text)
      .toLowerCase()
      .includes(query.toLowerCase()),
  );
  return (
    <section className="sd-section" id="audit">
      <Heading
        title="Audit Log"
        caption="Riwayat perubahan pada prototype, bukan audit log yang tahan manipulasi."
      />
      <div className="sd-panel">
        <Field label="Cari aktivitas">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Role, referensi, atau aktivitas"
          />
        </Field>
        <div className="sd-records">
          {visible.map((a) => (
            <div className="sd-record" key={a.id}>
              <span>
                <small>
                  {a.time} · {a.actor}
                </small>
                <strong>{a.ticketId}</strong>
                <p>{a.text}</p>
              </span>
            </div>
          ))}
          {!visible.length && (
            <p className="sd-muted">Belum ada aktivitas yang cocok.</p>
          )}
        </div>
      </div>
    </section>
  );
}
export function IntegrationCenter({
  settings,
  onSave,
}: {
  settings: IntegrationSettings;
  onSave: (s: IntegrationSettings) => void;
}) {
  const [notice, setNotice] = useState("");
  return (
    <section className="sd-section" id="integrasi">
      <Heading
        title="Integrasi WhatsApp"
        caption="Konfigurasi mock notifikasi. Tidak meminta token API atau kredensial sungguhan."
      />
      <form
        className="sd-form"
        onSubmit={(e) => {
          e.preventDefault();
          const d = new FormData(e.currentTarget);
          onSave({
            provider: "WhatsApp Cloud API",
            sender: read(d, "sender"),
            template: read(d, "template"),
            enabled: d.has("enabled"),
          });
          setNotice("Konfigurasi simulasi tersimpan.");
        }}
      >
        <div className="sd-fields">
          <Field label="Provider">
            <input value={settings.provider} readOnly />
          </Field>
          <Field label="Nama pengirim demo">
            <input
              name="sender"
              defaultValue={settings.sender}
              required
              maxLength={100}
            />
          </Field>
          <Field wide label="Nama template pesan">
            <input
              name="template"
              defaultValue={settings.template}
              required
              maxLength={100}
            />
          </Field>
        </div>
        <label className="sd-check">
          <input
            type="checkbox"
            name="enabled"
            defaultChecked={settings.enabled}
          />{" "}
          Aktifkan simulasi otorisasi pesan
        </label>
        <div className="sd-actions">
          <button className="sd-primary" type="submit">
            Simpan konfigurasi demo
          </button>
        </div>
        <p role="status" className="sd-muted">
          {notice}
        </p>
      </form>
    </section>
  );
}
