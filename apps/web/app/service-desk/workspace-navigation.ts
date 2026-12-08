"use client";
import { useSyncExternalStore } from "react";

export const menu = [
  { id: "ringkasan", label: "Ringkasan" },
  { id: "lapor", label: "Buat laporan" },
  { id: "tiket", label: "Tiket saya" },
  { id: "kanban", label: "Kelola tiket" },
  { id: "maintenance", label: "Maintenance" },
  { id: "dokumentasi", label: "Dokumentasi" },
  { id: "proyek", label: "Proyek" },
  { id: "notifikasi", label: "Notifikasi" },
  { id: "admin", label: "Akun & akses" },
  { id: "kontak", label: "Kontak penerima" },
  { id: "template", label: "Template pesan" },
  { id: "blast", label: "WhatsApp Blast" },
  { id: "integrasi", label: "Integrasi" },
  { id: "audit", label: "Audit log" },
];
function subscribeHash(callback: () => void) {
  window.addEventListener("hashchange", callback);
  return () => window.removeEventListener("hashchange", callback);
}
function getHash() {
  return window.location.hash.slice(1) || "ringkasan";
}
function serverHash() {
  return "ringkasan";
}
export function go(view: string) {
  window.location.hash = view;
  window.scrollTo({ top: 0, behavior: "instant" });
}
export function useWorkspaceHash() {
  return useSyncExternalStore(subscribeHash, getHash, serverHash);
}
