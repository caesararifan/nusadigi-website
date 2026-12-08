"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import type { DemoUser } from "./workspace-model";
import { demoUsername, demoPassword } from "./demo-session";
import type { Role } from "./rbac";

export function DemoLogin({
  users,
  onLogin,
  message,
}: {
  users: DemoUser[];
  onLogin: (username: string, password: string) => boolean;
  message?: string;
}) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!onLogin(username, password)) {
      setError("Username atau password demo salah, atau akun tidak aktif.");
      setPassword("");
    }
  }
  return (
    <main className="sd-main sd-auth-main nd-auth">
      <div className="sd-auth-layout">
        <div className="sd-auth-brand">
          <div className="nd-auth-index">NUSADIGI / TECHNOLOGY OPERATIONS</div>
          <h1>Portal pelaporan<br/>NusaDigi.</h1>
          <p>
            Masuk untuk melaporkan kendala, memantau tiket, dan mengakses
            informasi sesuai tanggung jawab Anda.
          </p>
          <div className="nd-auth-links"><span>Pelaporan · Tiket · Maintenance</span><Link className="text-link" href="/">Website NusaDigi ↗</Link></div>
        </div>
        <div className="nd-auth-form-area"><div className="sd-auth-card">
          <span className="eyebrow">SERVICE DESK / AKSES INTERNAL</span>
          <h2>Masuk ke Service Desk</h2>
          <p className="sd-muted">
            Gunakan akun simulasi yang tersedia untuk review.
          </p>
          {message && (
            <p className="sd-auth-alert" role="status">
              {message}
            </p>
          )}
          <form onSubmit={submit} className="sd-auth-form">
            <label className="sd-field">
              <span>Username</span>
              <input
                name="username"
                value={username}
                onChange={(e) => {
                  setUsername(e.target.value);
                  setError("");
                }}
                required
                autoComplete="username"
                autoCapitalize="none"
                spellCheck={false}
                aria-describedby={error ? "login-error" : undefined}
                maxLength={100}
                placeholder="Contoh: karyawan"
              />
            </label>
            <label className="sd-field">
              <span>Password demo</span>
              <div className="sd-password-field">
                <input
                  name="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setError("");
                  }}
                  required
                  autoComplete="current-password"
                  aria-describedby={error ? "login-error" : undefined}
                  maxLength={100}
                  placeholder="Masukkan password demo"
                />
                <button
                  type="button"
                  className="sd-secondary"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-pressed={showPassword}
                >
                  {showPassword ? "Sembunyikan" : "Lihat"}
                </button>
              </div>
            </label>
            {error && (
              <p id="login-error" className="sd-auth-alert" role="alert">
                {error}
              </p>
            )}
            <button className="sd-primary" type="submit">
              Masuk
            </button>
          </form>
          <details className="sd-demo-credentials">
            <summary>Daftar akun untuk review</summary>
            <p className="sd-muted">
              Kredensial berikut sengaja dipublikasikan untuk simulasi. Bukan
              akun operasional. Pilih username, lalu masukkan password demo
              secara manual.
            </p>
            <div className="sd-credential-list">
              {users.map((u) => (
                <div key={u.id}>
                  <button
                    className="sd-credential-name"
                    type="button"
                    disabled={!u.active}
                    onClick={() => {
                      setUsername(demoUsername(u.id));
                      setPassword("");
                      setError("");
                    }}
                  >
                    {u.name}
                  </button>
                  <small>
                    {u.roles.join(" · ")}
                    {!u.active ? " · Nonaktif" : ""}
                  </small>
                  <code>
                    {demoUsername(u.id)} / {demoPassword(u.id)}
                  </code>
                </div>
              ))}
            </div>
          </details>
          <p className="sd-auth-footnote">
            Prototype frontend. Jangan gunakan kredensial atau data pribadi
            asli. Tidak terhubung ke server autentikasi.
          </p>
        </div></div>
      </div>
    </main>
  );
}
export function AccessDenied({
  role,
  unknown,
  onBack,
}: {
  role: Role;
  unknown: boolean;
  onBack: () => void;
}) {
  return (
    <section className="sd-forbidden" aria-labelledby="sd-forbidden-heading">
      <div className="sd-forbidden-code">{unknown ? "404" : "403"}</div>
      <h2 id="sd-forbidden-heading">
        {unknown ? "Halaman tidak ditemukan" : "Akses ditolak"}
      </h2>
      <p>
        {unknown
          ? "Alamat halaman yang diminta tidak tersedia."
          : `Role ${role} tidak memiliki permission untuk membuka halaman ini. Hubungi administrator bila akses diperlukan.`}
      </p>
      <button className="sd-primary" onClick={onBack}>
        Kembali ke ringkasan
      </button>
      <small>Simulasi pemeriksaan akses frontend.</small>
    </section>
  );
}
