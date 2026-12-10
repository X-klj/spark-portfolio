import type { ReactNode } from "react";
import Link from "next/link";
import type { Work } from "@/types/work";
import { WorkCard } from "./WorkCard";
import { Icon } from "@/components/ui/Icon";

export function WorkRows({ items }: { items: Work[] }) {
  if (items.length === 0) return null;

  const rows: ReactNode[] = [];
  for (let i = 0; i < items.length; i += 2) {
    const pair = items.slice(i, i + 2);
    const variant = ["a", "b", "c"][(i / 2) % 3] ?? "a";
    rows.push(
      <div className={`works-row works-row--${variant}`} key={`row-${i}`}>
        {pair.map((work, j) => (
          <WorkCard key={work.slug} work={work} index={i + j} />
        ))}
        {pair.length === 1 ? (
          <div className="works-row__aside">
            <p className="mono-label">Archive note</p>
            <p>更多作品正在整理中。档案会按年份与媒介继续增补。</p>
            <Link className="text-link" href="/works">
              查看全部作品 <Icon name="arrowRight" />
            </Link>
          </div>
        ) : null}
      </div>
    );
  }

  return <div className="works-stack">{rows}</div>;
}
