import Image from "next/image";
import Link from "next/link";
import { ThemeControl } from "./theme";
import "./public-design.css";

const navigation = [
  { label: "Tentang", href: "#profil" },
  { label: "Layanan", href: "#layanan" },
  { label: "Sistem pelaporan", href: "#pelaporan" },
  { label: "Dokumentasi", href: "#dokumentasi" },
];

const services = [
  { title: "Pengembangan sistem", description: "Pengembangan dan integrasi perangkat lunak berdasarkan kebutuhan operasional.", icon: "development" },
  { title: "Pemeliharaan sistem", description: "Pemeliharaan aplikasi dan tindak lanjut terhadap gangguan layanan.", icon: "maintenance" },
  { title: "Dukungan pengguna", description: "Penanganan kendala penggunaan sistem melalui portal pelaporan internal.", icon: "support" },
  { title: "Dokumentasi", description: "Panduan penggunaan, referensi teknis, dan informasi pembaruan sistem.", icon: "documentation" },
] as const;

type ServiceIconName = (typeof services)[number]["icon"];

function ServiceIcon({ name }: { name: ServiceIconName }) {
  const paths = {
    development: <><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 8h18M9 12l-2 2 2 2m6-4 2 2-2 2"/></>,
    maintenance: <><path d="M20 11a8 8 0 1 1-3-5.8L20 8M20 3v5h-5"/><path d="M8 12h3l2-3 2 5h2"/></>,
    support: <><path d="M4 5h16v11H10l-5 4v-4H4zM8 9h8m-8 3h5"/></>,
    documentation: <><path d="M6 3h8l4 4v14H6zM14 3v5h4M9 12h6m-6 4h6"/></>,
  };
  return <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}

function Arrow() {
  return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6"/></svg>;
}

function Brand({ light = false }: { light?: boolean }) {
  return (
    <Link className="brand" href="#beranda" aria-label="NusaDigi, beranda">
      <Image src={light ? "/images/nusadigi-brand-light.svg" : "/images/nusadigi-brand.svg"} alt="NusaDigi" width={350} height={104} className={"brand-logo" + (light ? "" : " brand-theme-light")} priority={!light}/>
      {!light && <Image src="/images/nusadigi-brand-light.svg" alt="" width={350} height={104} className="brand-logo brand-theme-dark"/>}
    </Link>
  );
}

function Header() {
  return (
    <header className="site-header nd-header">
      <div className="container header-inner">
        <Brand/>
        <nav className="desktop-nav" aria-label="Navigasi utama">
          {navigation.map(item => <Link key={item.href} href={item.href}>{item.label}</Link>)}
        </nav>
        <ThemeControl/>
        <Link className="nd-button nd-primary nd-header-cta" href="/service-desk#login">Masuk portal <Arrow/></Link>
        <details className="mobile-nav">
          <summary aria-label="Menu navigasi"><span/><span/><span/></summary>
          <nav aria-label="Navigasi mobile">
            {navigation.map(item => <Link key={item.href} href={item.href}>{item.label}</Link>)}
            <Link href="/service-desk#login">Masuk portal</Link>
          </nav>
        </details>
      </div>
    </header>
  );
}

function Hero() {
  return (
    <section className="nd-hero" id="beranda">
      <div className="container">
        <div className="nd-hero-grid">
          <div className="nd-hero-copy">
            <span className="nd-eyebrow">Technology &amp; Digital Engineering</span>
            <h1>Dukungan teknologi<br className="nd-desktop-break"/> untuk <em>operasional.</em></h1>
            <p>NusaDigi mengembangkan, memelihara, dan mendukung sistem digital di lingkungan NusaQu.</p>
            <div className="nd-actions">
              <Link className="nd-button nd-primary" href="/service-desk#lapor">Buat laporan <Arrow/></Link>
              <Link className="nd-button nd-outline" href="#profil">Tentang NusaDigi</Link>
            </div>
          </div>
          <aside className="nd-identity" aria-label="Identitas NusaDigi">
            <div className="nd-identity-heading"><span>Divisi teknologi</span><span className="nd-identity-rule"/></div>
            <Image src="/images/nusadigi-brand.svg" alt="NusaDigi" width={350} height={104} className="nd-identity-logo brand-theme-light"/>
            <Image src="/images/nusadigi-brand-light.svg" alt="" width={350} height={104} className="nd-identity-logo brand-theme-dark"/>
            <p>Technology &amp;<br/>Digital Engineering</p>
            <div className="nd-identity-parent"><span>Bagian dari ekosistem</span><Image src="/images/nusaqu-logo.png" alt="NusaQu" width={200} height={60} className="parent-logo"/></div>
          </aside>
        </div>
        <div className="nd-quick-access" aria-label="Akses cepat">
          <strong>Akses cepat</strong>
          <Link href="/service-desk#tiket">Pantau laporan <Arrow/></Link>
          <Link href="/service-desk#maintenance">Informasi maintenance <Arrow/></Link>
          <Link href="/service-desk#dokumentasi">Panduan pengguna <Arrow/></Link>
        </div>
      </div>
    </section>
  );
}

function About() {
  return (
    <section className="nd-section nd-about" id="profil">
      <div className="container nd-about-grid">
        <div><span className="nd-eyebrow">Tentang kami</span><h2>Mengenal NusaDigi.</h2></div>
        <div className="nd-about-copy">
          <p>NusaDigi merupakan divisi Technology &amp; Digital Engineering dalam ekosistem NusaQu. Kami berfokus pada pengembangan perangkat lunak, integrasi sistem, serta pemeliharaan teknologi untuk mendukung kebutuhan operasional.</p>
          <p>Melalui portal ini, pengguna dapat mengakses layanan dukungan, menyampaikan kendala, dan memperoleh informasi terkait penggunaan sistem.</p>
        </div>
      </div>
    </section>
  );
}

function Services() {
  return (
    <section className="nd-section nd-services" id="layanan">
      <div className="container">
        <div className="nd-section-heading"><div><span className="nd-eyebrow">Layanan kami</span><h2>Ruang lingkup layanan.</h2></div><p>Pengembangan dan dukungan teknologi untuk kebutuhan internal.</p></div>
        <div className="nd-service-grid">
          {services.map(service => <article key={service.icon} className="nd-service"><div className="nd-service-icon"><ServiceIcon name={service.icon}/></div><h3>{service.title}</h3><p>{service.description}</p></article>)}
        </div>
      </div>
    </section>
  );
}

function Reporting() {
  return (
    <section className="nd-section nd-reporting" id="pelaporan">
      <div className="container">
        <div className="nd-report-panel">
          <div className="nd-report-copy">
            <span className="nd-eyebrow">Portal internal / Service Desk</span>
            <h2>Sistem pelaporan<br/>internal.</h2>
            <p>Sampaikan kendala penggunaan sistem dan pantau tindak lanjutnya melalui satu portal NusaDigi.</p>
            <div className="nd-actions">
              <Link className="nd-button nd-primary" href="/service-desk#lapor">Buat laporan <Arrow/></Link>
              <Link className="nd-button nd-outline" href="/service-desk#login">Masuk portal</Link>
            </div>
            <p className="nd-demo-note">Portal masih dalam tahap simulasi. Gunakan data contoh.</p>
          </div>
          <div className="nd-report-flow">
            <h3>Cara menggunakan portal</h3>
            {[
              ["01", "Masuk ke portal", "Gunakan akun sesuai hak akses Anda."],
              ["02", "Sampaikan kendala", "Isi informasi dan detail kendala yang dialami."],
              ["03", "Pantau tindak lanjut", "Lihat status dan pembaruan melalui daftar tiket."],
            ].map(([number, title, description]) => <div className="nd-flow-step" key={number}><span>{number}</span><div><h4>{title}</h4><p>{description}</p></div></div>)}
          </div>
        </div>
      </div>
    </section>
  );
}

function Resources() {
  return (
    <section className="nd-section nd-resources" id="dokumentasi">
      <div className="container nd-resources-grid">
        <div><span className="nd-eyebrow">Informasi &amp; panduan</span><h2>Referensi pengguna.</h2><p>Informasi untuk membantu penggunaan layanan dan sistem internal.</p></div>
        <div className="nd-resource-list">
          {[
            { title: "Dokumentasi & panduan", text: "Referensi penggunaan dan informasi sistem.", href: "/service-desk#dokumentasi" },
            { title: "Informasi maintenance", text: "Jadwal pemeliharaan dan pengumuman layanan.", href: "/service-desk#maintenance" },
            { title: "Bantuan penggunaan sistem", text: "Sampaikan kendala melalui portal pelaporan.", href: "/service-desk#lapor" },
          ].map(item => <Link href={item.href} key={item.href}><div><h3>{item.title}</h3><p>{item.text}</p></div><Arrow/></Link>)}
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="nd-footer">
      <div className="container">
        <div className="nd-footer-main">
          <div><Brand light/><p>Technology &amp; Digital Engineering<br/>Bagian dari ekosistem NusaQu.</p></div>
          <div><strong>Perusahaan</strong><Link href="#profil">Tentang NusaDigi</Link><Link href="#layanan">Layanan</Link></div>
          <div><strong>Dukungan</strong><Link href="#pelaporan">Sistem pelaporan</Link><Link href="#dokumentasi">Dokumentasi</Link><Link href="/service-desk#maintenance">Maintenance</Link></div>
        </div>
        <div className="nd-footer-end"><span>© {new Date().getFullYear()} NusaDigi.</span><Link href="#beranda">Kembali ke atas ↑</Link></div>
      </div>
    </footer>
  );
}

export default function HomePage() {
  return <div className="nd-public"><Header/><main><Hero/><About/><Services/><Reporting/><Resources/></main><Footer/></div>;
}
