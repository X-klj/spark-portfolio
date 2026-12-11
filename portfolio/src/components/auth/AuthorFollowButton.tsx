"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { authErrorMessage, authFetch } from "@/lib/auth-api";
import { useAuth } from "./AuthProvider";

export function AuthorFollowButton({
  authorId,
  initialCount,
}: {
  authorId: number;
  initialCount?: number;
}) {
  const { user } = useAuth();
  const [following, setFollowing] = useState(false);
  const [count, setCount] = useState(initialCount ?? 0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user || user.id === authorId) return;
    let cancelled = false;

    authFetch<{ following: boolean; followerCount: number }>(
      `/api/users/${authorId}/follow-state`
    )
      .then((data) => {
        if (cancelled) return;
        setFollowing(data.following);
        setCount(data.followerCount);
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [authorId, user]);

  if (user?.id === authorId) {
    return <span className="follow-button follow-button--self">这是你</span>;
  }

  if (!user) {
    return (
      <Link className="follow-button" href="/login">
        关注
      </Link>
    );
  }

  async function toggleFollow() {
    setBusy(true);
    setError("");

    try {
      const data = await authFetch<{
        following: boolean;
        followerCount: number;
      }>(`/api/users/${authorId}/follow`, {
        method: following ? "DELETE" : "POST",
      });
      setFollowing(data.following);
      setCount(data.followerCount);
    } catch (err) {
      setError(authErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="follow-wrap">
      <button
        className="follow-button"
        type="button"
        aria-pressed={following}
        onClick={toggleFollow}
        disabled={busy}
      >
        {busy ? "处理中…" : following ? "已关注" : "关注"}
      </button>
      {count > 0 ? <span className="follow-count">{count}</span> : null}
      {error ? <span className="follow-error">{error}</span> : null}
    </div>
  );
}
