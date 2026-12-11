import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getAuthor } from "@/lib/works-api";
import { WorkRows } from "@/components/works/WorkRows";
import { AuthorFollowButton } from "@/components/auth/AuthorFollowButton";
import { Icon } from "@/components/ui/Icon";

type AuthorPageProps = {
  params: Promise<{ id: string }>;
};

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: AuthorPageProps): Promise<Metadata> {
  const { id } = await params;
  const data = await getAuthor(id);
  if (!data) return { title: "作者" };

  return {
    title: data.user.name || "作者",
    description: `${data.user.name || "作者"}上传的 AI 视觉作品。`,
    alternates: { canonical: `/authors/${data.user.id}` },
  };
}

export default async function AuthorPage({ params }: AuthorPageProps) {
  const { id } = await params;
  const data = await getAuthor(id);
  if (!data) notFound();

  const { user, works } = data;
  const fallback = (user.name || "星").trim().charAt(0).toUpperCase();

  return (
    <div className="view">
      <div className="wrap author-page">
        <Link className="detail__back" href="/works">
          <Icon name="arrowLeft" size={11} />
          返回作品集
        </Link>

        <header className="author-hero">
          {user.avatarUrl ? (
            <Image
              className="author-hero__avatar"
              src={user.avatarUrl}
              alt={`${user.name || "作者"}的头像`}
              width={96}
              height={96}
            />
          ) : (
            <span className="author-hero__avatar author-hero__avatar--fallback" aria-hidden="true">
              {fallback}
            </span>
          )}
          <div className="author-hero__copy">
            <p className="mono-label">Author / 作者</p>
            <h1 className="author-hero__name">{user.name || "未命名作者"}</h1>
            <p className="author-hero__meta">{works.length} 件作品</p>
          </div>
          <AuthorFollowButton authorId={user.id} initialCount={user.followerCount} />
        </header>

        <section className="author-works" aria-labelledby="authorWorksTitle">
          <div className="section-head">
            <p className="section-head__label mono-label">Works / 作品</p>
            <h2 className="section-head__title" id="authorWorksTitle">
              上传作品
            </h2>
            <p className="section-head__more mono-label">
              {String(works.length).padStart(2, "0")} Works
            </p>
          </div>
          {works.length > 0 ? (
            <WorkRows items={works} />
          ) : (
            <p className="author-empty">这位作者还没有上传作品。</p>
          )}
        </section>
      </div>
    </div>
  );
}
