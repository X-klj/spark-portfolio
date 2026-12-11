import type { Metadata } from "next";
import Link from "next/link";
import { getWorks } from "@/lib/works-api";
import { site } from "@/data/site";
import { pad } from "@/lib/format";
import { FilterBar, type FilterValue } from "@/components/works/FilterBar";
import { WorkRows } from "@/components/works/WorkRows";
import { Icon } from "@/components/ui/Icon";
import { WorksScrollRestoration } from "@/components/works/WorksScrollRestoration";

const worksDescription = `浏览${site.name}的全部作品，按图像、影像与系列筛选。`;

export const metadata: Metadata = {
  title: "作品集",
  description: worksDescription,
  alternates: { canonical: "/works" },
  openGraph: {
    title: `作品集 — ${site.name}`,
    description: worksDescription,
    url: "/works",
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
    title: `作品集 — ${site.name}`,
    description: worksDescription,
    images: ["/media/signal-drift/poster.jpg"],
  },
};

type WorksPageProps = {
  searchParams: Promise<{ type?: string | string[] }>;
};

function parseFilter(value: string | string[] | undefined): FilterValue {
  const raw = Array.isArray(value) ? value[0] : value;
  if (raw === "image" || raw === "video" || raw === "series") return raw;
  return "all";
}

export const dynamic = "force-dynamic";

export default async function WorksPage({ searchParams }: WorksPageProps) {
  const works = await getWorks();
  const params = await searchParams;
  const active = parseFilter(params.type);
  const list =
    active === "all" ? works : works.filter((work) => work.type === active);

  return (
    <div className="view">
      <WorksScrollRestoration />
      <div className="wrap">
        <header className="page-head">
          <p className="page-head__label mono-label">Works / 作品集</p>
          <h1 className="page-head__title" id="view-title">
            作品集
          </h1>
          <p className="page-head__lede">
            共 {works.length} 件作品，三种媒介。按全部、图像、影像与系列筛选；筛选状态会保留在网址里，刷新或分享后仍可回到同一视图。
          </p>
          <div className="page-head__count">
            <strong>{pad(works.length)}</strong>Works / 2023—2025
          </div>
        </header>

        <FilterBar active={active} />

        <div className="works-status">
          <span id="worksStatus" aria-live="polite">
            显示 <strong>{pad(list.length)}</strong> 件作品
          </span>
          <span>Image / Moving Image / Series</span>
        </div>

        <div id="worksGrid">
          {list.length > 0 ? (
            <WorkRows items={list} />
          ) : (
            <div className="empty">
              <p className="mono-label">No works</p>
              <h2>这个分类下暂时没有作品</h2>
              <p>试试其他媒介，或回到完整档案。</p>
              <Link className="text-link" href="/works">
                查看全部作品 <Icon name="arrowRight" />
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
