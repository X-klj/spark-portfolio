import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getWork, getWorks } from "@/lib/works-api";
import { site } from "@/data/site";
import { pad, TYPE_CN, TYPE_EN } from "@/lib/format";
import { baseUrl } from "@/lib/site";
import { Icon } from "@/components/ui/Icon";
import { WorkMedia } from "@/components/media/WorkMedia";
import { WorkDetailActions } from "@/components/works/WorkDetailActions";
import { WorkAuthor } from "@/components/works/WorkAuthor";
import { WorkReactions } from "@/components/works/WorkReactions";

type WorkPageProps = {
  params: Promise<{ slug: string }>;
};

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: WorkPageProps): Promise<Metadata> {
  const { slug } = await params;
  const work = await getWork(slug);
  if (!work) return { title: "404" };

  const coverMedia = work.media[0];
  const useCover = work.cover.endsWith(".jpg");
  const image = useCover ? work.cover : "/media/signal-drift/poster.jpg";
  const imageWidth = useCover ? (coverMedia?.width ?? 1280) : 1280;
  const imageHeight = useCover ? (coverMedia?.height ?? 720) : 720;

  return {
    title: `${work.title} / ${work.titleEn ?? ""}`,
    description: work.summary,
    alternates: { canonical: `/works/${work.slug}` },
    openGraph: {
      type: "article",
      title: `${work.title} / ${work.titleEn ?? ""}`,
      description: work.summary,
      url: `/works/${work.slug}`,
      images: [
        {
          url: image,
          width: imageWidth,
          height: imageHeight,
          alt: work.coverAlt,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${work.title} / ${work.titleEn ?? ""}`,
      description: work.summary,
      images: [image],
    },
  };
}

export default async function WorkPage({ params }: WorkPageProps) {
  const { slug } = await params;
  const [work, works] = await Promise.all([getWork(slug), getWorks()]);
  if (!work) notFound();

  const index = works.findIndex((item) => item.slug === work.slug);
  const previous = works[(index - 1 + works.length) % works.length];
  const next = works[(index + 1) % works.length];
  const subject = encodeURIComponent(`关于《${work.title}》的询问`);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: work.title,
    alternateName: work.titleEn,
    creator: { "@type": "Person", name: site.studio },
    dateCreated: String(work.year),
    genre: TYPE_EN[work.type],
    description: work.summary,
    keywords: work.tags.join(", "),
    image: `${baseUrl}${work.cover}`,
    url: `${baseUrl}/works/${work.slug}`,
  };

  return (
    <div className="view">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="wrap detail" data-slug={work.slug}>
        <WorkAuthor author={work.author} />

        <div className="detail__top">
          <Link className="detail__back" href="/works">
            <Icon name="arrowLeft" size={11} />
            返回作品集
          </Link>
          <span className="detail__top-index">
            Work {pad(index + 1)} / {pad(works.length)}
          </span>
        </div>

        <WorkDetailActions slug={work.slug} uploadedBy={work.uploadedBy} />

        <header className="detail__head">
          <p className="eyebrow detail__eyebrow">
            {TYPE_EN[work.type]} — {work.year}
          </p>
          <h1 className="detail__title" id="view-title">
            {work.title}
          </h1>
          <p className="detail__en">{work.titleEn}</p>
          <p className="detail__summary">{work.summary}</p>
        </header>

        <div className="detail__body">
          <aside className="detail__aside">
            <dl className="detail__meta">
              <div>
                <dt>年份</dt>
                <dd>{work.year}</dd>
              </div>
              <div>
                <dt>类型</dt>
                <dd>
                  {TYPE_CN[work.type]} / {TYPE_EN[work.type]}
                </dd>
              </div>
              <div>
                <dt>工具</dt>
                <dd>
                  {work.tools.map((tool) => (
                    <span key={tool}>{tool}</span>
                  ))}
                </dd>
              </div>
              <div>
                <dt>标签</dt>
                <dd>
                  {work.tags.map((tag) => (
                    <span key={tag}>{tag}</span>
                  ))}
                </dd>
              </div>
              <div>
                <dt>编号</dt>
                <dd>
                  {pad(index + 1)} / {pad(works.length)}
                </dd>
              </div>
            </dl>
            <a
              className="detail__inquire"
              href={`mailto:${site.email}?subject=${subject}`}
            >
              询问作品 <Icon name="arrowUpRight" size={12} />
            </a>
          </aside>

          <div className="detail__main">
            <div className="detail__text">
              {work.description.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
            {work.prompt ? (
              <div className="detail__prompt">
                <p className="mono-label">Prompt / 提示词</p>
                <pre>{work.prompt}</pre>
              </div>
            ) : null}
            <WorkMedia media={work.media} workTitle={work.title} />
          </div>
        </div>

        <nav className="pager" aria-label="作品翻页">
          <Link className="pager__link" href={`/works/${previous.slug}`}>
            <span className="pager__label">
              <Icon name="arrowLeft" size={10} /> 上一件 / Previous
            </span>
            <span className="pager__title">{previous.title}</span>
            <span className="pager__en">{previous.titleEn}</span>
          </Link>
          <Link
            className="pager__link pager__link--next"
            href={`/works/${next.slug}`}
          >
            <span className="pager__label">
              下一件 / Next <Icon name="arrowRight" size={10} />
            </span>
            <span className="pager__title">{next.title}</span>
            <span className="pager__en">{next.titleEn}</span>
          </Link>
        </nav>

        <div className="detail__cta">
          <p className="detail__cta-label mono-label">Inquiry / 委托</p>
          <div className="detail__cta-body">
            <p className="detail__cta-text">作品收藏、展览与委托，欢迎来信。</p>
            <a
              className="text-link"
              href={`mailto:${site.email}?subject=${subject}`}
            >
              {site.email} <Icon name="arrowUpRight" />
            </a>
          </div>
        </div>
      </div>
      <WorkReactions slug={work.slug} />
    </div>
  );
}
