import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { getWorks } from "@/lib/works-api";
import { site } from "@/data/site";
import { pad, TYPE_CN } from "@/lib/format";
import { Icon } from "@/components/ui/Icon";
import { WorkRows } from "@/components/works/WorkRows";
import { ContactSection } from "@/components/layout/ContactSection";
import { ParticleField } from "@/components/effects/ParticleField";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default async function HomePage() {
  const works = await getWorks();
  const hero = works[0];
  const heroMedia = hero.media[0];
  const featured = works.filter((work) => work.featured).slice(0, 4);

  return (
    <div className="view">
      <section className="hero" aria-labelledby="heroTitle">
        <ParticleField className="hero__particles" />
        <div className="wrap hero__grid">
          <div className="hero__intro">
            <p className="eyebrow">{site.name} / {site.nameCn} / 2023—2025</p>
            <h1 className="hero__title" id="heroTitle">
              让图像在暗处
              <br />
              自己发光
            </h1>
            <p className="hero__lede">
              一间关于生成图像与动态影像的私人放映室。{works.length} 件作品，按年份与媒介归档；声音退场，作品留在光里。
            </p>
            <div className="hero__meta">
              <div className="hero__stat">
                <span className="hero__stat-label">作品</span>
                <span className="hero__stat-value">
                  <span className="od-nowrap">{pad(works.length)} 件</span>
                </span>
              </div>
              <div className="hero__stat">
                <span className="hero__stat-label">媒介</span>
                <span className="hero__stat-value">图像 / 影像 / 系列</span>
              </div>
              <div className="hero__stat">
                <span className="hero__stat-label">年份</span>
                <span className="hero__stat-value">2023—2025</span>
              </div>
            </div>
          </div>

          <figure className="hero__media">
            <Link
              className="hero__figure"
              href={`/works/${hero.slug}`}
              aria-label={`查看作品：${hero.title}`}
            >
              <Image
                className="hero__img"
                src={hero.cover}
                alt={hero.coverAlt}
                width={heroMedia?.width ?? 1200}
                height={heroMedia?.height ?? 1500}
                sizes="(max-width: 960px) 100vw, 42vw"
                priority
                unoptimized={hero.cover.endsWith(".svg")}
              />
            </Link>
            <figcaption className="hero__caption">
              <span className="hero__caption-index">Featured / 01</span>
              <span className="hero__caption-title">
                {hero.title} / {hero.year} / {TYPE_CN[hero.type]}
              </span>
            </figcaption>
          </figure>
        </div>
        <div className="wrap hero__foot">
          <span className="hero__scroll">
            向下浏览 <Icon name="arrowDown" size={11} />
          </span>
          <span className="hero__spark-hint">
            <span className="hero__spark-dot" aria-hidden="true" />
            移动 / 点击 · 点亮
          </span>
        </div>
      </section>

      <section className="section" aria-labelledby="selectedTitle">
        <div className="wrap">
          <div className="section-head">
            <p className="section-head__label mono-label">01 / Selected Works</p>
            <h2 className="section-head__title" id="selectedTitle">
              精选作品
            </h2>
            <Link className="section-head__more text-link" href="/works">
              全部 {pad(works.length)} 件 <Icon name="arrowRight" />
            </Link>
          </div>
          <WorkRows items={featured} />
        </div>
      </section>

      <section className="section" aria-labelledby="methodTitle">
        <div className="wrap">
          <div className="section-head">
            <p className="section-head__label mono-label">02 / Method</p>
            <h2 className="section-head__title" id="methodTitle">
              先有命题 再有图像
            </h2>
            <Link className="section-head__more text-link" href="/about">
              阅读完整方法 <Icon name="arrowRight" />
            </Link>
          </div>
          <div className="about-grid about-grid--flush">
            <aside className="about-aside about-aside--static">
              <p className="mono-label">Studio</p>
              <p>一个人的图像与影像实践。以生成模型为起点，以手工筛选与编排结束。</p>
            </aside>
            <div className="about-main">
              <section className="method">
                <span className="method__num">01</span>
                <div>
                  <h3>限定，再采样</h3>
                  <p>
                    每一件作品从一个视觉命题开始——干涉、残影、阈值。先把变量收紧，再让模型在窄范围内反复采样。
                  </p>
                </div>
              </section>
              <section className="method">
                <span className="method__num">02</span>
                <div>
                  <h3>只做减法</h3>
                  <p>
                    后期只做减法。挑选、裁切、重排，删掉所有不能支撑命题的细节，直到画面里只剩必要的信息。
                  </p>
                </div>
              </section>
              <section className="method">
                <span className="method__num">03</span>
                <div>
                  <h3>按档案保存</h3>
                  <p>
                    作品以图像、无声循环影像和系列三种形式存在。它们被编号、标注年份与工具，像档案一样可被检索。
                  </p>
                </div>
              </section>
            </div>
          </div>
        </div>
      </section>

      <ContactSection title="有项目 或只是想聊聊图像" />
    </div>
  );
}
