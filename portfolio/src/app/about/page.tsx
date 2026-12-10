import type { Metadata } from "next";
import { site } from "@/data/site";
import { ContactSection } from "@/components/layout/ContactSection";

const aboutDescription = "Studio 的图像与影像实践：从命题到采样，再到档案。";

export const metadata: Metadata = {
  title: "关于",
  description: aboutDescription,
  alternates: { canonical: "/about" },
  openGraph: {
    title: `关于 — ${site.name}`,
    description: aboutDescription,
    url: "/about",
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
    title: `关于 — ${site.name}`,
    description: aboutDescription,
    images: ["/media/signal-drift/poster.jpg"],
  },
};

const tools = [
  ["生成", "Stable Diffusion / ComfyUI"],
  ["合成", "TouchDesigner / After Effects"],
  ["编写", "Python / FFmpeg"],
  ["整理", "Photoshop / Lightroom"],
] as const;

export default function AboutPage() {
  return (
    <div className="view">
      <div className="wrap">
        <header className="page-head">
          <p className="page-head__label mono-label">About / 关于</p>
          <h1 className="page-head__title" id="view-title">
            先有命题
            <br />
            再有图像
          </h1>
          <p className="page-head__lede">
            Studio 是一个人的图像与影像实践。作品以生成模型为起点，以手工筛选与编排结束。这里只陈列结果，不解释过程。
          </p>
        </header>

        <h2 className="sr-only">创作方法</h2>
        <div className="about-grid">
          <aside className="about-aside">
            <p className="mono-label">Method / 方法</p>
            <p>每件作品都从一个可以一句话说清的命题开始。剩下的工作，是删掉所有不必要的东西。</p>
          </aside>
          <div className="about-main">
            <section className="method">
              <span className="method__num">01</span>
              <div>
                <h3>限定，再采样</h3>
                <p>
                  先把变量收紧：一个颜色关系、一种扫描方式、一条边界。然后让模型在窄范围内反复采样，直到命题开始显影。
                </p>
              </div>
            </section>
            <section className="method">
              <span className="method__num">02</span>
              <div>
                <h3>只做减法</h3>
                <p>
                  挑选、裁切、重排。构图在后期被简化到只剩必要的信息；噪点与压缩痕迹被保留，因为它们也是图像的一部分。
                </p>
              </div>
            </section>
            <section className="method">
              <span className="method__num">03</span>
              <div>
                <h3>按档案保存</h3>
                <p>
                  作品以图像、无声循环影像和系列三种形式存在。每件作品都有编号、年份、工具与标签，可以像档案一样被检索和引用。
                </p>
              </div>
            </section>
          </div>
        </div>

        <section className="tools">
          <h2 className="tools__label mono-label">Tools / 工具</h2>
          <div className="tools__list">
            {tools.map(([label, value]) => (
              <div className="tool-row" key={label}>
                <span>{label}</span>
                <span>{value}</span>
              </div>
            ))}
          </div>
        </section>
      </div>

      <ContactSection title="如果你也在意图像在暗处的样子" />
    </div>
  );
}
