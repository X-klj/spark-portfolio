import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { ParticleField } from "@/components/effects/ParticleField";
import { AuthProvider } from "@/components/auth/AuthProvider";
import { baseUrl, siteDescription } from "@/lib/site";
import { site } from "@/data/site";

export const metadata: Metadata = {
  metadataBase: new URL(baseUrl),
  title: {
    default: `${site.name} — ${site.nameCn}`,
    template: `%s — ${site.name}`,
  },
  description: siteDescription,
  applicationName: site.name,
  authors: [{ name: site.studio }],
  icons: { icon: "/favicon.svg" },
  openGraph: {
    type: "website",
    locale: "zh_CN",
    siteName: site.name,
    title: `${site.name} — ${site.nameCn}`,
    description: siteDescription,
    images: [
      {
        url: "/media/signal-drift/poster.jpg",
        width: 1280,
        height: 720,
        alt: "深蓝与石青色扫描线构成的抽象影像",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${site.name} — ${site.nameCn}`,
    description: siteDescription,
    images: ["/media/signal-drift/poster.jpg"],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0C0C0B",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="zh-CN">
      <body>
        <AuthProvider>
          <ParticleField
            className="site-particles"
            densityScale={0.75}
            interactive={false}
          />
          <a className="skip-link" href="#main">
            跳到主要内容
          </a>
          <SiteHeader />
          <main id="main" tabIndex={-1}>
            {children}
          </main>
          <SiteFooter />
        </AuthProvider>
      </body>
    </html>
  );
}
