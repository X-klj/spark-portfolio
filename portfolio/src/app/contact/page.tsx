import type { Metadata } from "next";
import { site } from "@/data/site";
import { ContactForm } from "@/components/contact/ContactForm";
import { Icon } from "@/components/ui/Icon";

const description = `联系 ${site.name}：项目合作、展览、作品授权与图像委托。`;

export const metadata: Metadata = {
  title: "联系",
  description,
  alternates: { canonical: "/contact" },
  openGraph: {
    title: `联系 — ${site.name}`,
    description,
    url: "/contact",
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
    title: `联系 — ${site.name}`,
    description,
    images: ["/media/signal-drift/poster.jpg"],
  },
};

const details = [
  ["Location", "中国 / 远程"],
  ["Response", "2 个工作日内"],
  ["Availability", "2026 / 接受新项目"],
] as const;

export default function ContactPage() {
  return (
    <div className="view contact-page">
      <div className="wrap">
        <header className="page-head">
          <p className="page-head__label mono-label">Contact / 联系</p>
          <h1 className="page-head__title" id="view-title">
            星火
          </h1>
          <p className="page-head__lede">
            写几句关于你的项目、展览或想法。你可以直接写信，也可以用下面的表单生成一封邮件。
          </p>
          <div className="page-head__count">
            <strong>01</strong>
            Direct / 直接联系
          </div>
        </header>

        <div className="contact-page__grid">
          <aside className="contact-page__aside">
            <p className="mono-label">Direct / 直接联系</p>
            <a className="contact-page__email" href={`mailto:${site.email}`}>
              {site.email} <Icon name="arrowUpRight" size={13} />
            </a>

            <dl className="contact-page__meta">
              {details.map(([label, value]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>

            <div className="contact-page__social">
              <p className="mono-label">Elsewhere</p>
              <div>
                <span>Instagram</span>
                <span>Vimeo</span>
                <span>Are.na</span>
              </div>
            </div>
          </aside>

          <div className="contact-page__form">
            <ContactForm />
          </div>
        </div>

        <div className="contact-page__note">
          <p className="mono-label">No brief yet?</p>
          <p>
            也可以只写一句“你好”，告诉我你最近在看的图像、电影或展览。
          </p>
        </div>
      </div>
    </div>
  );
}
