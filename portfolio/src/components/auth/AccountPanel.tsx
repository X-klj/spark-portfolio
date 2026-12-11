"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { authErrorMessage } from "@/lib/auth-api";
import { useAuth } from "./AuthProvider";

export function AccountPanel() {
  const router = useRouter();
  const { user, loading, logout } = useAuth();
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
  }, [loading, user, router]);

  async function handleLogout() {
    setBusy(true);
    setStatus("正在退出…");
    try {
      await logout();
      router.replace("/login");
    } catch (error) {
      setStatus(authErrorMessage(error));
      setBusy(false);
    }
  }

  if (loading || !user) {
    return (
      <>
        <p className="auth-panel__label mono-label">Account / 账户</p>
        <h2 className="auth-panel__title">读取账户</h2>
        <p className="auth-panel__copy">正在确认登录状态…</p>
        <p className="auth-status" role="status" aria-live="polite">{status}</p>
      </>
    );
  }

  return (
    <>
      <p className="auth-panel__label mono-label">Account / 账户</p>
      <h2 className="auth-panel__title">你的账户</h2>
      <p className="auth-panel__copy">你好，{user.name || user.email}。</p>

      <dl className="account-card">
        <div className="account-row">
          <dt>Email</dt>
          <dd>{user.email}</dd>
        </div>
        <div className="account-row">
          <dt>Name</dt>
          <dd>{user.name || "未填写"}</dd>
        </div>
        <div className="account-row">
          <dt>Role</dt>
          <dd>{user.role === "admin" ? "管理员" : "用户"}</dd>
        </div>
        <div className="account-row">
          <dt>Verified</dt>
          <dd>{user.emailVerifiedAt ? "已验证" : "未验证"}</dd>
        </div>
        <div className="account-row">
          <dt>Verified at</dt>
          <dd>
            {user.emailVerifiedAt
              ? new Date(user.emailVerifiedAt).toLocaleString("zh-CN")
              : "—"}
          </dd>
        </div>
      </dl>

      <div className="account-actions">
        <button type="button" onClick={handleLogout} disabled={busy}>
          {busy ? "处理中…" : "退出登录"}
        </button>
        <Link className="auth-link" href="/">返回作品集</Link>
      </div>
      <p className="auth-status" role="status" aria-live="polite">{status}</p>
    </>
  );
}
