import Link from "next/link";
import { site } from "@/data/site";
import { Icon } from "@/components/ui/Icon";

export function ContactSection({ title }: { title: string }) {
  return (
    <section className="contact" aria-labelledby="contactTitle">
      <div className="wrap contact__grid">
        <p className="contact__label mono-label">Contact / 联系</p>
        <div className="contact__body">
          <h2 className="contact__title" id="contactTitle">
            {title}
          </h2>
          <Link className="contact__mail" href="/contact">
            联系 / Contact <Icon name="arrowUpRight" size={16} />
          </Link>
          <p className="contact__meta">
            <a href={`mailto:${site.email}`}>{site.email}</a>
            <span>合作、展览与作品授权，欢迎来信。</span>
            <span>Studio — 中国 / 远程</span>
          </p>
        </div>
      </div>
    </section>
  );
}
