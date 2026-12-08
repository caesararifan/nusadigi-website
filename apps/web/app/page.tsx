import Image from "next/image";
import Link from "next/link";
import { ThemeControl } from "./theme";

const navigation = [
  { label: "Tentang", href: "#profil" },
  { label: "Proyek", href: "#proyek" },
  { label: "Dokumentasi", href: "#dokumentasi" },
  { label: "Maintenance", href: "/service-desk#maintenance" },
];

const portalSections = [
  {
    title: "Pelaporan kendala",
    href: "/service-desk#lapor",
    description: "Laporkan masalah penggunaan sistem.",
  },
  {
    title: "Informasi maintenance",
    href: "/service-desk#maintenance",
    description: "Informasi pemeliharaan dan gangguan sistem.",
  },
  {
    title: "Dokumentasi",
    href: "#dokumentasi",
    description: "Panduan penggunaan dan referensi proyek.",
  },
  {
    title: "Pengembangan proyek",
    href: "#proyek",
    description: "Kenali sistem dan arah pengembangannya.",
  },
];

const ecosystemUnits = [
  {
    name: "Nusa Farm",
    src: "/images/ecosystem/nusa-farm.png",
    width: 782,
    height: 270,
  },
  {
    name: "Nusa Feed",
    src: "/images/ecosystem/nusa-feed.png",
    width: 813,
    height: 270,
  },
  {
    name: "Nusa Waste",
    src: "/images/ecosystem/nusa-waste.png",
    width: 894,
    height: 270,
  },
  {
    name: "Nusa Hub",
    src: "/images/ecosystem/nusa-hub.png",
    width: 4501,
    height: 1160,
  },
  {
    name: "Nusa Research",
    src: "/images/ecosystem/nusa-research.png",
    width: 4501,
    height: 1291,
  },
  {
    name: "Nusa Academy",
    src: "/images/ecosystem/nusa-academy.png",
    width: 2164,
    height: 511,
  },
  {
    name: "Nusa Meat",
    src: "/images/ecosystem/nusa-meat.png",
    width: 854,
    height: 270,
  },
  {
    name: "Nusa Rich",
    src: "/images/ecosystem/nusa-rich.png",
    width: 1648,
    height: 494,
  },
];

const projects = [
  {
    name: "NusaQu ERP",
    type: "Enterprise Resource Planning",
    description:
      "Digitalisasi proses operasional NusaQu, dengan modul NusaFeed sebagai bagian awal pengembangan.",
    focus: "Pengadaan dan operasional NusaFeed",
    stage: "Pengembangan bertahap",
  },
  {
    name: "Kerja NusaQu",
    type: "Sistem kepegawaian",
    description:
      "Sistem internal untuk menunjang administrasi kepegawaian dan aktivitas kerja.",
    focus: "Pemeliharaan aplikasi",
    stage: "Sistem yang sudah tersedia",
  },
  {
    name: "NusaDigi",
    type: "Portal informasi teknologi",
    description:
      "Website identitas divisi teknologi yang disiapkan menjadi pusat informasi, dokumentasi, dan dukungan sistem.",
    focus: "Branding dan fondasi portal",
    stage: "Dalam pengembangan",
  },
];

function Brand({ light = false }: { light?: boolean }) {
  return (
    <Link className="brand" href="#beranda" aria-label="NusaDigi, beranda">
      <Image
        src={
          light
            ? "/images/nusadigi-brand-light.svg"
            : "/images/nusadigi-brand.svg"
        }
        alt="NusaDigi"
        width={350}
        height={104}
        className={"brand-logo" + (light ? "" : " brand-theme-light")}
        priority={!light}
      />
      {!light && (
        <Image
          src="/images/nusadigi-brand-light.svg"
          alt=""
          width={350}
          height={104}
          className="brand-logo brand-theme-dark"
        />
      )}
    </Link>
  );
}

function Header() {
  return (
    <header className="site-header">
      <div className="container header-inner">
        <Brand />
        <nav className="desktop-nav" aria-label="Navigasi utama">
          {navigation.map((item) => (
            <Link key={item.href} href={item.href}>
              {item.label}
            </Link>
          ))}
        </nav>
        <Link className="header-action" href="/service-desk#lapor">
          Bantuan sistem
        </Link>
        <ThemeControl />
        <details className="mobile-nav">
          <summary aria-label="Menu navigasi">
            <span />
            <span />
            <span />
          </summary>
          <nav aria-label="Navigasi mobile">
            {navigation.map((item) => (
              <Link key={item.href} href={item.href}>
                {item.label}
              </Link>
            ))}
            <Link href="/service-desk#lapor">Bantuan sistem</Link>
          </nav>
        </details>
      </div>
    </header>
  );
}

function Hero() {
  return (
    <section className="hero" id="beranda">
      <div className="container">
        <div className="hero-layout">
          <div className="hero-copy">
            <span className="eyebrow">
              Technology &amp; Digital Engineering
            </span>
            <h1>
              Teknologi untuk <span>ekosistem NusaQu.</span>
            </h1>
            <p>
              NusaDigi mengembangkan dan memelihara sistem digital untuk
              mendukung kegiatan operasional NusaQu. Kenali proyek, dokumentasi,
              dan arah pengembangan teknologi kami.
            </p>
            <div className="hero-actions">
              <Link className="button-primary" href="#proyek">
                Jelajahi proyek
              </Link>
              <Link className="text-link" href="#profil">
                Tentang NusaDigi
              </Link>
            </div>
          </div>
          <aside className="portal-index" aria-label="Informasi teknologi">
            <div className="portal-index-heading">
              <h2>Layanan internal</h2>
              <Link className="text-link" href="/service-desk#login">
                Masuk ke Service Desk
              </Link>
            </div>
            {portalSections.map((item) => (
              <Link
                className="portal-index-link"
                href={item.href}
                key={item.href}
              >
                <div>
                  <strong>{item.title}</strong>
                  <p>{item.description}</p>
                </div>
              </Link>
            ))}
          </aside>
        </div>
        <div className="hero-affiliation">
          <span>Bagian dari ekosistem</span>
          <Image
            src="/images/nusaqu-logo.png"
            alt="NusaQu"
            width={200}
            height={60}
            className="parent-logo"
          />
          <span className="affiliation-note">
            Pengembangan sistem · Pemeliharaan · Dokumentasi
          </span>
        </div>
      </div>
    </section>
  );
}

function Projects() {
  return (
    <section className="section projects" id="proyek">
      <div className="container">
        <div className="section-heading">
          <div>
            <span className="eyebrow">Pengembangan teknologi</span>
            <h2>Proyek dan sistem.</h2>
          </div>
          <p>
            Kenali sistem yang sudah tersedia dan pekerjaan yang sedang
            dikembangkan dalam ekosistem NusaQu.
          </p>
        </div>
        <div className="project-list">
          {projects.map((project) => (
            <article className="project-row" key={project.name}>
              <div className="project-name">
                <span className="project-type">{project.type}</span>
                <h3>{project.name}</h3>
              </div>
              <div className="project-description">
                <p>{project.description}</p>
                <span>{project.focus}</span>
              </div>
              <div className="project-stage">
                <span>{project.stage}</span>
              </div>
            </article>
          ))}
        </div>
        <p className="section-note">
          Ringkasan proyek ini bukan pemantauan status layanan secara langsung.
        </p>
        <Link className="text-link" href="/service-desk#proyek">
          Buka daftar proyek
        </Link>
      </div>
    </section>
  );
}

function Information() {
  return (
    <section className="section information">
      <div className="container">
        <div className="section-heading">
          <div>
            <span className="eyebrow">Informasi dan dukungan</span>
            <h2>Bantuan penggunaan sistem</h2>
          </div>
          <p>
            Pilih layanan untuk membuka Service Desk. Selama simulasi, gunakan data contoh.
          </p>
        </div>
        <div className="information-grid">
          <article className="information-item" id="maintenance">
            <h3>Informasi pemeliharaan</h3>
            <p>
              Ruang untuk pengumuman jadwal pemeliharaan, gangguan layanan, dan
              pembaruan sistem.
            </p>
            <div className="availability">
              <Link className="text-link" href="/service-desk#maintenance">
                Lihat jadwal pemeliharaan
              </Link>
            </div>
          </article>
          <article className="information-item" id="dokumentasi">
            <h3>Pusat dokumentasi</h3>
            <p>
              Referensi untuk pengguna sistem dan tim pengembang, termasuk
              panduan dan catatan perubahan.
            </p>
            <div className="availability">
              <Link className="text-link" href="/service-desk#dokumentasi">
                Buka panduan
              </Link>
            </div>
          </article>
          <article className="information-item" id="bantuan">
            <h3>Pelaporan kendala</h3>
            <p>
              Ruang untuk menyampaikan kendala aplikasi, melacak tindak lanjut,
              dan berkomunikasi dengan tim teknologi.
            </p>
            <div className="availability">
              <Link className="text-link" href="/service-desk#lapor">
                Buat laporan simulasi
              </Link>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}

function Profile() {
  return (
    <section className="section profile" id="profil">
      <div className="container profile-layout">
        <div>
          <span className="eyebrow">Tentang NusaDigi</span>
          <h2>Membangun teknologi dari kebutuhan operasional.</h2>
          <p>
            NusaDigi merupakan divisi teknologi dan rekayasa digital dalam
            ekosistem NusaQu. Fokusnya meliputi pengembangan perangkat lunak,
            integrasi sistem, dan pemeliharaan teknologi untuk mendukung proses
            bisnis.
          </p>
          <p>
            Website ini menjadi fondasi identitas dan akses informasi teknologi
            yang akan dikembangkan secara bertahap.
          </p>
        </div>
        <div className="ecosystem" id="ekosistem">
          <span className="eyebrow">Ekosistem NusaQu</span>
          <div className="ecosystem-units">
            {ecosystemUnits.map((unit) => (
              <div className="ecosystem-unit" key={unit.name}>
                <Image
                  src={unit.src}
                  width={unit.width}
                  height={unit.height}
                  alt={unit.name}
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-main">
        <div className="footer-brand">
          <Brand light />
          <p>
            Technology &amp; Digital Engineering
            <br />
            Bagian dari ekosistem NusaQu.
          </p>
        </div>
        <div className="footer-links">
          <strong>Informasi</strong>
          <Link href="#profil">Tentang NusaDigi</Link>
          <Link href="#proyek">Proyek dan sistem</Link>
          <Link href="#ekosistem">Ekosistem</Link>
        </div>
        <div className="footer-links">
          <strong>Dukungan sistem</strong>
          <Link href="/service-desk#maintenance">Maintenance</Link>
          <Link href="#dokumentasi">Dokumentasi</Link>
          <Link href="/service-desk#lapor">Pelaporan kendala</Link>
        </div>
      </div>
      <div className="container footer-bottom">
        <span>© {new Date().getFullYear()} NusaDigi.</span>
        <Link href="#beranda">Kembali ke atas</Link>
      </div>
    </footer>
  );
}

export default function HomePage() {
  return (
    <>
      <Header />
      <main>
        <Hero />
        <Projects />
        <Information />
        <Profile />
      </main>
      <Footer />
    </>
  );
}
