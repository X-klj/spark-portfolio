"use client";

import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { authErrorMessage, authFetch } from "@/lib/auth-api";
import { useAuth } from "@/components/auth/AuthProvider";

export function WorkDetailActions({
  slug,
  uploadedBy,
}: {
  slug: string;
  uploadedBy?: number | null;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const currentSlug = pathname.split("/").filter(Boolean).pop() || slug;
  const { user } = useAuth();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  if (!user || !uploadedBy || user.id !== uploadedBy) return null;

  async function handleDelete() {
    if (!window.confirm("删除这件作品？此操作不可撤销。")) return;

    setBusy(true);
    setError("");

    try {
      await authFetch(`/api/works/${encodeURIComponent(currentSlug)}`, {
        method: "DELETE",
      });
      router.push("/works");
      router.refresh();
    } catch (err) {
      setError(authErrorMessage(err));
      setBusy(false);
    }
  }

  return (
    <div className="work-owner-actions">
      <button type="button" onClick={handleDelete} disabled={busy}>
        {busy ? "删除中…" : "删除作品"}
      </button>
      <p className="auth-status" role="status" aria-live="polite">{error}</p>
    </div>
  );
}
