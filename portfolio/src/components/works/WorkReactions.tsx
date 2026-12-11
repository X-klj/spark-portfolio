"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { authErrorMessage, authFetch } from "@/lib/auth-api";
import { useAuth } from "@/components/auth/AuthProvider";
import { Icon } from "@/components/ui/Icon";

type ReactionState = {
  likeCount: number;
  favoriteCount: number;
  liked: boolean;
  favorited: boolean;
};

export function WorkReactions({ slug }: { slug: string }) {
  const router = useRouter();
  const { user } = useAuth();
  const [state, setState] = useState<ReactionState>({
    likeCount: 0,
    favoriteCount: 0,
    liked: false,
    favorited: false,
  });
  const [busy, setBusy] = useState<"like" | "favorite" | null>(null);
  const [status, setStatus] = useState("");

  useEffect(() => {
    let cancelled = false;
    authFetch<ReactionState>(`/api/works/${slug}/reactions`)
      .then((data) => {
        if (!cancelled) setState(data);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [slug]);

  function requireLogin() {
    if (user) return true;
    router.push("/login");
    return false;
  }

  async function toggleLike() {
    if (!requireLogin()) return;
    setBusy("like");
    setStatus("");
    try {
      const data = await authFetch<{ liked: boolean; likeCount: number }>(
        `/api/works/${slug}/like`,
        { method: state.liked ? "DELETE" : "POST" }
      );
      setState((current) => ({ ...current, liked: data.liked, likeCount: data.likeCount }));
    } catch (error) {
      setStatus(authErrorMessage(error));
    } finally {
      setBusy(null);
    }
  }

  async function toggleFavorite() {
    if (!requireLogin()) return;
    setBusy("favorite");
    setStatus("");
    try {
      const data = await authFetch<{
        favorited: boolean;
        favoriteCount: number;
      }>(`/api/works/${slug}/favorite`, {
        method: state.favorited ? "DELETE" : "POST",
      });
      setState((current) => ({
        ...current,
        favorited: data.favorited,
        favoriteCount: data.favoriteCount,
      }));
    } catch (error) {
      setStatus(authErrorMessage(error));
    } finally {
      setBusy(null);
    }
  }

  async function share() {
    const url = window.location.href;
    try {
      await navigator.clipboard.writeText(url);
      setStatus("链接已复制");
    } catch {
      window.prompt("复制作品链接", url);
      setStatus("请手动复制链接");
    }
    window.setTimeout(() => setStatus(""), 2200);
  }

  return (
    <div className="reaction-dock" role="group" aria-label="作品互动">
      {status ? <p className="reaction-toast" role="status" aria-live="polite">{status}</p> : null}
      <button
        className={state.liked ? "is-active" : undefined}
        type="button"
        aria-pressed={state.liked}
        aria-label={state.liked ? "取消点赞" : "点赞"}
        onClick={toggleLike}
        disabled={busy === "like"}
      >
        <Icon name="heart" size={15} />
        <span>{state.likeCount}</span>
      </button>
      <button
        className={state.favorited ? "is-active" : undefined}
        type="button"
        aria-pressed={state.favorited}
        aria-label={state.favorited ? "取消收藏" : "收藏"}
        onClick={toggleFavorite}
        disabled={busy === "favorite"}
      >
        <Icon name="bookmark" size={15} />
        <span>{state.favoriteCount}</span>
      </button>
      <button type="button" aria-label="复制作品链接" onClick={share}>
        <Icon name="share" size={15} />
        <span>分享</span>
      </button>
    </div>
  );
}
