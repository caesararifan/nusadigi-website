import Image from "next/image";
import Link from "next/link";
import { ThemeControl } from "./theme";

export default function NotFound() {
  return (
    <>
      <header className="site-header">
        <div className="container header-inner">
          <Link className="brand" href="/" aria-label="NusaDigi, beranda">
            <Image
              src="/images/nusadigi-brand.svg"
              alt="NusaDigi"
              width={350}
              height={104}
              className="brand-logo brand-theme-light"
            />
            <Image
              src="/images/nusadigi-brand-light.svg"
              alt=""
              width={350}
              height={104}
              className="brand-logo brand-theme-dark"
            />
          </Link>
          <div style={{ marginLeft: "auto" }}>
            <ThemeControl />
          </div>
        </div>
      </header>
      <main className="container site-error">
        <span className="eyebrow">404 / NusaDigi</span>
        <h1>Halaman tidak ditemukan.</h1>
        <p>
          Alamat yang Anda buka tidak tersedia. Kembali ke beranda untuk
          melanjutkan.
        </p>
        <div className="error-links">
          <Link href="/" className="button-primary">
          Kembali ke beranda
          </Link>
          <Link href="/service-desk" className="text-link">Buka Service Desk</Link>
        </div>
      </main>
    </>
  );
}
