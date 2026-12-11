"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { authErrorMessage, authFetch } from "@/lib/auth-api";
import { useAuth } from "./AuthProvider";

type Status = { message: string; state?: "error" | "success" } | null;

export function RegisterForm() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [status, setStatus] = useState<Status>(null);

  useEffect(() => {
    if (!loading && user) router.replace("/account");
  }, [loading, user, router]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!event.currentTarget.reportValidity()) return;

    const data = new FormData(event.currentTarget);
    const password = String(data.get("password") || "");
    const confirmPassword = String(data.get("confirmPassword") || "");

    if (password !== confirmPassword) {
      setStatus({ message: "两次输入的密码不一致", state: "error" });
      return;
    }

    setBusy(true);
    setStatus({ message: "正在创建账户…" });

    try {
      await authFetch("/api/auth/register", {
        method: "POST",
        body: JSON.stringify({
          email: String(data.get("email") || "").trim(),
          password,
          name: String(data.get("name") || "").trim() || undefined,
        }),
      });
      setDone(true);
      setStatus({
        message: "验证邮件已发送，请查收 QQ 邮箱。",
        state: "success",
      });
    } catch (error) {
      setStatus({ message: authErrorMessage(error), state: "error" });
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    return (
      <>
        <p className="auth-panel__label mono-label">Account / 账户</p>
        <h2 className="auth-panel__title">查收邮件</h2>
        <div className="auth-result">
          <span className="auth-result__mark" aria-hidden="true">✓</span>
          <p className="auth-result__text">
            验证邮件已经生成。请打开 QQ 邮箱，点击邮件中的验证链接，然后回来登录。
          </p>
          <div className="auth-result__actions">
            <Link className="auth-link" href="/login">前往登录</Link>
            <Link className="auth-link" href="/">返回作品集</Link>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <p className="auth-panel__label mono-label">Account / 账户</p>
      <h2 className="auth-panel__title">注册</h2>
      <p className="auth-panel__copy">创建一个邮箱账户，保存你的作品档案与后续合作记录。</p>

      <form className="auth-form" onSubmit={handleSubmit}>
        <label className="auth-field">
          <span>称呼</span>
          <input name="name" type="text" autoComplete="name" placeholder="怎么称呼你（可选）" maxLength={80} />
        </label>
        <label className="auth-field">
          <span>邮箱</span>
          <input name="email" type="email" autoComplete="email" placeholder="you@qq.com" required />
        </label>
        <label className="auth-field">
          <span>密码</span>
          <input
            name="password"
            type="password"
            autoComplete="new-password"
            placeholder="至少 8 个字符"
            minLength={8}
            maxLength={72}
            required
          />
        </label>
        <label className="auth-field">
          <span>确认密码</span>
          <input
            name="confirmPassword"
            type="password"
            autoComplete="new-password"
            placeholder="再次输入密码"
            minLength={8}
            maxLength={72}
            required
          />
        </label>
        <button className="auth-submit" type="submit" disabled={busy}>
          <span>{busy ? "处理中…" : "注册并发送验证邮件"}</span>
          <span className="auth-submit__arrow" aria-hidden="true">→</span>
        </button>
        <p className="auth-status" role="status" aria-live="polite" data-state={status?.state}>
          {status?.message || ""}
        </p>
        <p className="auth-note">
          验证邮件会发送到 QQ 邮箱。请先完成邮箱验证，再使用密码或验证码登录。
        </p>
      </form>

      <div className="auth-links">
        <p>已有账号？<Link href="/login">登录</Link></p>
        <Link href="/">返回作品集</Link>
      </div>
    </>
  );
}
