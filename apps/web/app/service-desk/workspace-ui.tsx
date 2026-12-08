"use client";
import { useEffect, useRef, type ReactNode } from "react";
import { WorkspaceIcon } from "./workspace-shell";

export function DetailDrawer({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    dialog.showModal();
    return () => {
      if (dialog.open) dialog.close();
    };
  }, []);
  return (
    <dialog
      ref={ref}
      className="sd-drawer"
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="sd-drawer-inner">
        <header>
          <strong>{title}</strong>
          <button
            type="button"
            className="sd-icon-button"
            aria-label="Tutup panel"
            onClick={onClose}
          >
            <WorkspaceIcon name="close" />
          </button>
        </header>
        <div className="sd-drawer-content">{children}</div>
      </div>
    </dialog>
  );
}
export function Pagination({
  total,
  page,
  pageSize,
  onChange,
}: {
  total: number;
  page: number;
  pageSize: number;
  onChange: (p: number) => void;
}) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  return (
    <div className="sd-pagination">
      <span>
        {total ? Math.min((page - 1) * pageSize + 1, total) : 0}–
        {Math.min(page * pageSize, total)} dari {total} data
      </span>
      <div>
        <button
          type="button"
          className="sd-secondary"
          disabled={page <= 1}
          onClick={() => onChange(page - 1)}
        >
          Sebelumnya
        </button>
        <span>
          {page} / {pages}
        </span>
        <button
          type="button"
          className="sd-secondary"
          disabled={page >= pages}
          onClick={() => onChange(page + 1)}
        >
          Berikutnya
        </button>
      </div>
    </div>
  );
}
