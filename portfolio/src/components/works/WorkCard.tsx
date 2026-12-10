import type { CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import type { Work } from "@/types/work";
import { TYPE_CN, videoDuration } from "@/lib/format";
import { Icon } from "@/components/ui/Icon";
import { VideoPreview } from "@/components/media/VideoPreview";

export function WorkCard({ work, index }: { work: Work; index: number }) {
  const duration = videoDuration(work);
  const first = work.media[0];
  const coverWidth = first?.width ?? 1200;
  const coverHeight = first?.height ?? 1500;

  return (
    <article
      className="work-card"
      style={{ "--card-i": index } as CSSProperties}
    >
      <Link className="work-card__link" href={`/works/${work.slug}`}>
        <span className="work-card__media">
          <Image
            className="work-card__img"
            src={work.cover}
            alt={work.coverAlt}
            width={coverWidth}
            height={coverHeight}
            sizes="(max-width: 960px) 100vw, 60vw"
            loading={index === 0 ? "eager" : "lazy"}
            unoptimized={work.cover.endsWith(".svg")}
          />
          {work.type === "video" && first?.kind === "video" ? (
            <>
              <VideoPreview src={first.src} poster={first.poster ?? work.cover} />
              <span className="work-card__badge">
                <Icon name="play" size={7} />
                影像{duration ? ` · ${duration}` : ""}
              </span>
            </>
          ) : null}
        </span>
        <span className="work-card__meta">
          <span className="work-card__index">
            {String(work.order).padStart(2, "0")}
          </span>
          <span className="work-card__names">
            <span className="work-card__title">{work.title}</span>
            <span className="work-card__en">{work.titleEn}</span>
          </span>
          <span className="work-card__spec">
            {work.year} · {TYPE_CN[work.type]}
          </span>
        </span>
      </Link>
    </article>
  );
}
