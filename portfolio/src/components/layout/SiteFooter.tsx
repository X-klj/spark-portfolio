import Link from "next/link";
import { site } from "@/data/site";
import { BackToTop } from "./BackToTop";
import { AuthFooterLink } from "@/components/auth/AuthFooterLink";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="footer__top">
          <div className="footer__mark">
            <strong>{site.name}</strong>
            <span>{site.nameCn}</span>
          </div>
          <div className="footer__links">
            <Link href="/works">作品集</Link>
            <Link href="/about">关于</Link>
            <Link href="/contact">联系</Link>
            <AuthFooterLink />
            <a href={`mailto:${site.email}`}>{site.email}</a>
            <span className="footer__social">Instagram</span>
            <span className="footer__social">Vimeo</span>
            <span className="footer__social">Are.na</span>
            <BackToTop />
          </div>
        </div>
        <div className="footer__bottom">
          <span>© 2026 {site.studio} / {site.name}</span>
          <span>生成图像 · 动态影像 · 系列</span>
          <span>独立创作与委托</span>
        </div>
      </div>
    </footer>
  );
}
