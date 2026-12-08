"use client";
import { useState } from "react";
import type { Notice } from "./workspace-model";
import { Heading } from "./form-ui";

export function Notices({
  notices,
  canAuthorize,
  onAuthorize,
}: {
  notices: Notice[];
  canAuthorize: boolean;
  onAuthorize: (id: string) => void;
}) {
  const [selected, setSelected] = useState("");
  const item = notices.find((n) => n.id === selected);
  return (
    <section id="notifikasi" className="sd-section">
      <Heading
        title="Notification Center"
        caption="Riwayat simulasi antrean WhatsApp. Tidak ada koneksi Meta API atau pengiriman pesan nyata."
      />
      <div className="sd-panel sd-records">
        {notices.map((n) => (
          <button
            className="sd-record"
            key={n.id}
            onClick={() => setSelected(n.id)}
          >
            <span>
              <small>
                {n.reference} · {n.time}
              </small>
              <strong>{n.event}</strong>
              <small>{n.audience}</small>
            </span>
            <span className="sd-status">{n.state}</span>
          </button>
        ))}
        {!notices.length && (
          <p className="sd-muted">
            Belum ada notifikasi. Buat atau ubah status tiket dengan persetujuan
            WhatsApp.
          </p>
        )}
      </div>
      {item && (
        <article className="sd-detail">
          <h3>Preview pesan · {item.id}</h3>
          <p>{item.message}</p>
          <p className="sd-muted">{item.state}</p>
          {canAuthorize && item.state === "Menunggu otorisasi" && (
            <button className="sd-primary" onClick={() => onAuthorize(item.id)}>
              Otorisasi pesan demo
            </button>
          )}
        </article>
      )}
    </section>
  );
}
