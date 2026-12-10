import Link from "next/link";
import type { WorkType } from "@/types/work";
import { works } from "@/data/works";
import { pad } from "@/lib/format";

export type FilterValue = "all" | WorkType;

const labels: { value: FilterValue; label: string }[] = [
  { value: "all", label: "全部" },
  { value: "image", label: "图像" },
  { value: "video", label: "影像" },
  { value: "series", label: "系列" },
];

export function FilterBar({ active }: { active: FilterValue }) {
  const counts: Record<FilterValue, number> = {
    all: works.length,
    image: works.filter((work) => work.type === "image").length,
    video: works.filter((work) => work.type === "video").length,
    series: works.filter((work) => work.type === "series").length,
  };

  return (
    <div className="filters" role="group" aria-label="按媒介筛选">
      {labels.map(({ value, label }) => (
        <Link
          key={value}
          className="filter"
          href={value === "all" ? "/works" : `/works?type=${value}`}
          aria-current={active === value ? "page" : undefined}
          scroll={false}
        >
          <span>{label}</span>
          <span className="filter__count">{pad(counts[value])}</span>
        </Link>
      ))}
    </div>
  );
}
