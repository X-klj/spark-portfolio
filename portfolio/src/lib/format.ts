import type { Work } from "@/types/work";

export const TYPE_CN: Record<Work["type"], string> = {
  image: "图像",
  video: "影像",
  series: "系列",
};

export const TYPE_EN: Record<Work["type"], string> = {
  image: "Image",
  video: "Moving Image",
  series: "Series",
};

export function pad(value: number): string {
  return String(value).padStart(2, "0");
}

export function videoDuration(work: Work): string {
  const caption = work.media[0]?.caption ?? "";
  return caption.match(/\d{2}:\d{2}/)?.[0] ?? "";
}
