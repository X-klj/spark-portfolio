import Image from "next/image";
import Link from "next/link";
import type { Work } from "@/types/work";
import { AuthorFollowButton } from "@/components/auth/AuthorFollowButton";

export function WorkAuthor({ author }: { author: Work["author"] }) {
  if (!author) return null;

  const fallback = (author.name || "星").trim().charAt(0).toUpperCase();

  return (
    <div className="detail__author">
      <Link className="detail__author-link" href={`/authors/${author.id}`}>
        {author.avatarUrl ? (
          <Image
            className="detail__author-avatar"
            src={author.avatarUrl}
            alt={`${author.name || "作者"}的头像`}
            width={44}
            height={44}
          />
        ) : (
          <span className="detail__author-avatar detail__author-avatar--fallback" aria-hidden="true">
            {fallback}
          </span>
        )}
        <span className="detail__author-copy">
          <span className="mono-label">Author / 作者</span>
          <span className="detail__author-name">{author.name || "未命名作者"}</span>
        </span>
      </Link>
      <AuthorFollowButton authorId={author.id} />
    </div>
  );
}
