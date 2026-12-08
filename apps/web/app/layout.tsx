import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { ThemeSync } from "./theme";

export const metadata: Metadata = {
  title: {
    default: "NusaDigi — Technology & Digital Engineering",
    template: "%s | NusaDigi",
  },
  description:
    "NusaDigi merupakan divisi teknologi dan rekayasa digital dalam ekosistem NusaQu. Kenali pengembangan proyek, informasi pemeliharaan, dokumentasi, dan arah dukungan sistem.",
  applicationName: "NusaDigi",
  keywords: [
    "NusaDigi",
    "NusaQu",
    "Digital Technology",
    "Software Engineering",
    "ERP Development",
    "Internet of Things",
    "System Integration",
    "Teknologi Indonesia",
  ],
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#FFF8ED",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="id" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var t=localStorage.getItem("nusadigi-workspace-theme");document.documentElement.dataset.theme=["light","dark","system"].includes(t)?t:"light"}catch{}`,
          }}
        />
      </head>
      <body>
        <ThemeSync />
        {children}
      </body>
    </html>
  );
}
