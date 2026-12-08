import type { ReactNode } from "react";

export function Field({
  label,
  children,
  wide = false,
}: {
  label: string;
  children: ReactNode;
  wide?: boolean;
}) {
  return (
    <label className={wide ? "sd-field sd-wide" : "sd-field"}>
      <span>{label}</span>
      {children}
    </label>
  );
}
export function Options({ values }: { values: readonly string[] }) {
  return (
    <>
      {values.map((v) => (
        <option key={v}>{v}</option>
      ))}
    </>
  );
}
export function read(d: FormData, k: string) {
  return String(d.get(k) ?? "").trim();
}
export function Heading({
  title,
  caption,
}: {
  title: string;
  caption: string;
}) {
  return (
    <div className="sd-section-heading">
      <div>
        <h2>{title}</h2>
      </div>
      <p>{caption}</p>
    </div>
  );
}
