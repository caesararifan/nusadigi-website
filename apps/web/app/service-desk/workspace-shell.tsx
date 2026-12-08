"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import type { Role } from "./rbac";
import type { DemoUser } from "./workspace-model";

import { ThemeControl, useThemePreference } from "../theme";
const paths: Record<string, ReactNode> = {
  ringkasan: (
    <>
      <rect x="3" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="3" y="14" width="7" height="7" rx="1" />
      <rect x="14" y="14" width="7" height="7" rx="1" />
    </>
  ),
  lapor: (
    <>
      <rect x="5" y="3" width="14" height="18" rx="2" />
      <path d="M12 8v8m-4-4h8" />
    </>
  ),
  tiket: (
    <>
      <path d="M3 7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v3a2 2 0 0 0 0 4v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-3a2 2 0 0 0 0-4zM13 5v3m0 3v2m0 3v3" />
    </>
  ),
  kanban: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <path d="M9 7v10m6-10v6" />
    </>
  ),
  maintenance: (
    <>
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M16 3v4M8 3v4M3 10h18m-12 5h6" />
    </>
  ),
  kontak: (
    <>
      <rect x="4" y="3" width="16" height="18" rx="2" />
      <circle cx="12" cy="9" r="2.5" />
      <path d="M7 17a5 5 0 0 1 10 0M2 8h2m-2 5h2m-2 5h2" />
    </>
  ),
  template: (
    <>
      <path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9zM14 3v6h6M8 13h8m-8 4h5" />
    </>
  ),
  blast: (
    <>
      <path d="M3 11v2a2 2 0 0 0 2 2h3l12 4V5L8 9H5a2 2 0 0 0-2 2zM8 15l2 6h3l-2-5" />
    </>
  ),
  notifikasi: (
    <>
      <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9zM10 21h4" />
    </>
  ),
  proyek: (
    <>
      <path d="M3 7h7l2 2h9v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM3 7V5a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v2" />
    </>
  ),
  dokumentasi: (
    <>
      <path d="M12 5c-3-2-6-2-9-1v15c3-1 6-1 9 1 3-2 6-2 9-1V4c-3-1-6-1-9 1zm0 0v15" />
    </>
  ),
  admin: (
    <>
      <path d="M12 3l8 3v6c0 5-4 8-8 10-4-2-8-5-8-10V6zM9 12l2 2 4-4" />
    </>
  ),
  integrasi: (
    <>
      <path d="M10 3v5m4-5v5M7 8h10v4a5 5 0 0 1-10 0zm5 9v4" />
    </>
  ),
  audit: (
    <>
      <rect x="5" y="3" width="14" height="18" rx="2" />
      <path d="M9 8h6m-6 4h6m-6 4h6" />
    </>
  ),
  sidebar: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <path d="M9 4v16" />
    </>
  ),
  menu: <path d="M4 6h16M4 12h16M4 18h16" />,
  close: <path d="m6 6 12 12M18 6 6 18" />,
  logout: (
    <>
      <path d="M10 4H5a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h5m4-12 4 4-4 4m-5-4h9" />
    </>
  ),
};
export function WorkspaceIcon({ name }: { name: string }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name] ?? paths.ringkasan}
    </svg>
  );
}
const groups = [
  {
    label: "Pelaporan",
    ids: ["ringkasan", "lapor", "tiket", "kanban", "maintenance"],
  },
  { label: "Komunikasi", ids: ["kontak", "blast", "template", "notifikasi"] },
  { label: "Pengembangan", ids: ["proyek", "dokumentasi"] },
  { label: "Administrasi", ids: ["admin", "integrasi", "audit"] },
];
export function WorkspaceShell({
  account,
  role,
  menu,
  view,
  permissions,
  onLogout,
  onRole,
  children,
  notice,
}: {
  account: DemoUser;
  role: Role;
  menu: { id: string; label: string }[];
  view: string;
  permissions: number;
  onLogout: () => void;
  onRole: (r: Role) => void;
  children: ReactNode;
  notice: ReactNode;
}) {
  const [navOpen, setNavOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const pageLabel = menu.find((item) => item.id === view)?.label ?? "Akses halaman";
  useEffect(() => {
    const previous = document.title;
    document.title = pageLabel + " | Service Desk NusaDigi";
    return () => { document.title = previous; };
  }, [pageLabel]);
  useEffect(() => {
    if (!navOpen) return;
    closeButton.current?.focus();
    const restore = menuButton.current;
    const mobile = window.matchMedia("(max-width: 860px)");
    const closeOnDesktop = () => { if (!mobile.matches) setNavOpen(false); };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setNavOpen(false);
    };
    document.addEventListener("keydown", onKey);
    mobile.addEventListener("change", closeOnDesktop);
    return () => {
      document.removeEventListener("keydown", onKey);
      mobile.removeEventListener("change", closeOnDesktop);
      restore?.focus({ preventScroll: true });
    };
  }, [navOpen]);
  const theme = useThemePreference();
  const initials = account.name
    .split(/\s+/)
    .slice(0, 2)
    .map((s) => s[0]?.toUpperCase())
    .join("");
  return (
    <div
      data-theme={theme}
      className={"sd-console nd-workspace" + (collapsed ? " is-collapsed" : "")}
    >
      <button
        type="button"
        className="sd-mobile-scrim"
        hidden={!navOpen}
        aria-label="Tutup navigasi"
        onClick={() => setNavOpen(false)}
      />
      <aside
        id="sd-workspace-sidebar"
        className={"sd-console-aside" + (navOpen ? " is-open" : "")}
      >
        <div className="sd-console-brand">
          <Link href="/" aria-label="Beranda NusaDigi">
            <Image
              className="sd-brand-full"
              src="/images/nusadigi-brand.svg"
              alt="NusaDigi"
              width={350}
              height={104}
            />
            <Image
              className="sd-brand-dark"
              src="/images/nusadigi-brand-light.svg"
              alt="NusaDigi"
              width={350}
              height={104}
            />
            <Image
              className="sd-brand-symbol"
              src="/images/nusadigi-brand-symbol.svg"
              alt=""
              width={36}
              height={36}
            />
          </Link>
          <button
            className="sd-mobile-close"
              ref={closeButton}
            aria-label="Tutup menu"
            onClick={() => setNavOpen(false)}
          >
            <WorkspaceIcon name="close" />
          </button>
        </div>
        <div className="sd-console-space">
          <span className="sd-space-mark" aria-hidden="true"><WorkspaceIcon name="ringkasan"/></span>
          <div><strong>Service Desk</strong><small>Portal internal</small></div>
        </div>
        <nav aria-label="Menu workspace" className="sd-console-nav">
          {groups.map((g) => {
            const items = g.ids.flatMap((id) =>
              menu.filter((m) => m.id === id),
            );
            return (
              items.length > 0 && (
                <div className="sd-nav-group" key={g.label}>
                  <h2>{g.label}</h2>
                  {items.map((m) => (
                    <a
                      href={"#" + m.id}
                      key={m.id}
                      aria-current={view === m.id ? "page" : undefined}
                      aria-label={m.label}
                      title={m.label}
                      onClick={() => {
                        setNavOpen(false);
                        window.scrollTo({ top: 0, behavior: "instant" });
                      }}
                    >
                      <WorkspaceIcon name={m.id} />
                      <span>{m.label}</span>
                    </a>
                  ))}
                </div>
              )
            );
          })}
        </nav>
        <div className="sd-console-account">
          <div className="sd-console-identity">
            <span className="sd-avatar">{initials}</span>
            <div>
              <strong>{account.name}</strong>
              <small>{role}</small>
            </div>
          </div>
          {account.roles.length > 1 && (
            <label className="sd-field">
              <span>Role aktif</span>
              <select
                value={role}
                onChange={(e) => {
                  onRole(e.target.value as Role);
                  setNavOpen(false);
                }}
              >
                {account.roles.map((r) => (
                  <option key={r}>{r}</option>
                ))}
              </select>
            </label>
          )}
          <button
            type="button"
            onClick={onLogout}
            aria-label="Keluar"
            title="Keluar"
          >
            <WorkspaceIcon name="logout" />
            <span>Keluar</span>
          </button>
        </div>
      </aside>
      <div className="sd-console-body" inert={navOpen}>
        <header className="sd-console-top">
          <div className="sd-breadcrumb">
            <button
              type="button"
              className="sd-desktop-toggle"
              aria-label={collapsed ? "Buka sidebar" : "Tutup sidebar"}
              title={collapsed ? "Buka sidebar" : "Tutup sidebar"}
              aria-expanded={!collapsed}
              aria-controls="sd-workspace-sidebar"
              onClick={() => setCollapsed((v) => !v)}
            >
              <WorkspaceIcon name="sidebar" />
            </button>
            <button
              className="sd-mobile-menu"
                ref={menuButton}
                aria-controls="sd-workspace-sidebar"
              aria-label="Buka menu"
              aria-expanded={navOpen}
              onClick={() => setNavOpen((v) => !v)}
            >
              <WorkspaceIcon name="menu" />
            </button>
            <div className="nd-workspace-location"><small>{groups.find(g => g.ids.includes(view))?.label ?? "Workspace"}</small><strong>{pageLabel}</strong></div>
          </div>
          <div className="sd-top-account">
            <span className="sd-top-demo">
              <i /> Mode demo
            </span>
            <Link href="/">Website</Link>
            <ThemeControl />
            <span className="sd-avatar" title={account.name}>
              {initials}
            </span>
          </div>
        </header>
        <main className="sd-console-main">
          <div className="nd-workspace-notice"><details className="sd-review-note">
            <summary>Prototype · {permissions} permission aktif</summary>
            <p>
              Simulasi frontend. Sesi dan data demo berada di tab browser ini.
              Tidak ada autentikasi server, database, atau pengiriman WhatsApp
              nyata. Gunakan data fiktif saja.
            </p>
          </details>
          {notice}</div>
          <div className="sd-workspace-content">{children}</div>
        </main>
        <footer className="sd-console-footer">
          NusaDigi <span>Technology &amp; Digital Engineering</span>
        </footer>
      </div>
    </div>
  );
}
