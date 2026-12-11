import { site } from "@/data/site";
import { works as staticWorks } from "@/data/works";
import type { Work } from "@/types/work";

const apiBase = site.authApiUrl.replace(/\/$/, "");

export async function getWorks(): Promise<Work[]> {
  try {
    const response = await fetch(`${apiBase}/api/works`, {
      cache: "no-store",
    });
    if (!response.ok) throw new Error(`Works API ${response.status}`);
    const data = (await response.json()) as { works: Work[] };
    return data.works;
  } catch {
    return staticWorks;
  }
}

export async function getWork(slug: string): Promise<Work | null> {
  try {
    const response = await fetch(`${apiBase}/api/works/${encodeURIComponent(slug)}`, {
      cache: "no-store",
    });
    if (!response.ok) throw new Error(`Work API ${response.status}`);
    const data = (await response.json()) as { work: Work };
    return data.work;
  } catch {
    return staticWorks.find((work) => work.slug === slug) ?? null;
  }
}

export type AuthorProfile = {
  id: number;
  name: string | null;
  avatarUrl: string | null;
  followerCount: number;
};

export async function getAuthor(
  id: string
): Promise<{ user: AuthorProfile; works: Work[] } | null> {
  try {
    const response = await fetch(`${apiBase}/api/users/${encodeURIComponent(id)}`, {
      cache: "no-store",
    });
    if (!response.ok) return null;
    return (await response.json()) as { user: AuthorProfile; works: Work[] };
  } catch {
    return null;
  }
}
