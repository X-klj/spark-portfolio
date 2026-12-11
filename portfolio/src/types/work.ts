export type WorkType = "image" | "video" | "series";

export interface MediaItem {
  kind: "image" | "video";
  src: string;
  poster?: string;
  alt: string;
  width?: number;
  height?: number;
  caption?: string;
}

export interface Work {
  slug: string;
  title: string;
  titleEn?: string;
  year: number;
  type: WorkType;
  cover: string;
  coverAlt: string;
  aspect: "portrait" | "landscape" | "square";
  summary: string;
  prompt?: string;
  description: string[];
  tools: string[];
  tags: string[];
  credits?: string;
  featured: boolean;
  order: number;
  uploadedBy?: number | null;
  author?: {
    id: number;
    name: string | null;
    avatarUrl: string | null;
  } | null;
  media: MediaItem[];
}
