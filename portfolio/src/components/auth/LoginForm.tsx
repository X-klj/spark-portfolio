"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { authErrorMessage, authFetch } from "@/lib/auth-api";
import { useAuth } from "./AuthProvider";

type Mode = "code" | "password";
type Status = { message: string; state?: "error" | "success" } | null;

export function LoginForm() {
  const router = useRouter();
  const { user, loading, refresh } = useAuth();
  const codeFormRef = useRef<HTMLFormElement>(null);
  const [mode, setMode] = useState<Mode>("code");
  const [busy, setBusy] = useState(false);
  const [sending, setSending] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [codeStatus, setCodeStatus] = useState<Status>(null);
  const [passwordStatus, setPasswordStatus] = useState<Status>(null);

  useEffect(() => {
    if (!loading && user) router.replace("/account");
  }, [loading, user, router]);

  useEffect(() => {
    if (countdown <= 0) return;
    const timer = window.setInterval(() => {
      setCountdown((value) => Math.max(0, value - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [countdown]);

  async function sendCode() {
    const form = codeFormRef.current;
    const emailInput = form?.elements.namedItem("email") as HTMLInputElement | null;
    if (!form || !emailInput || !form.reportValidity()) return;

    setSending(true);
    setCodeStatus({ message: "正在发送验证码…" });

    try {
      await authFetch("/api/auth/request-code", {
        method: "POST",
        body: JSON.stringify({ email: emailInput.value.trim() }),
      });
      setCodeStatus({
        message: "验证码已发送至已注册邮箱。新邮箱请先注册。",
        state: "success",
      });
      setCountdown(60);
    } catch (error) {
      setCodeStatus({ message: authErrorMessage(error), state: "error" });
    } finally {
      setSending(false);
    }
  }

  async function handleCodeLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!event.currentTarget.reportValidity()) return;

    const data = new FormData(event.currentTarget);
    setBusy(true);
    setCodeStatus({ message: "正在验证验证码…" });

    try {
      await authFetch("/api/auth/login-code", {
        method: "POST",
        body: JSON.stringify({
          email: String(data.get("email") || "").trim(),
          code: String(data.get("code") || "").trim(),
        }),
      });
      await refresh();
      router.push("/account");
    } catch (error) {
      setCodeStatus({ message: authErrorMessage(error), state: "error" });
      setBusy(false);
    }
  }

  async function handlePasswordLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!event.currentTarget.reportValidity()) return;

    const data = new FormData(event.currentTarget);
    setBusy(true);
    setPasswordStatus({ message: "正在登录…" });

    try {
      await authFetch("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({
          email: String(data.get("email") || "").trim(),
          password: String(data.get("password") || ""),
        }),
      });
      await refresh();
      router.push("/account");
    } catch (error) {
      setPasswordStatus({ message: authErrorMessage(error), state: "error" });
      setBusy(false);
    }
  }

  return (
    <>
      <p className="auth-panel__label mono-label">Account / 账户</p>
      <h2 className="auth-panel__title">登录</h2>
      <p className="auth-panel__copy">使用 QQ 邮箱验证码，或使用密码进入你的档案。</p>

      <div className="auth-mode" role="tablist" aria-label="登录方式">
        <button
          type="button"
          role="tab"
          aria-selected={mode === "code"}
          className={mode === "code" ? "is-active" : undefined}
          onClick={() => setMode("code")}
        >
          验证码登录
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "password"}
          className={mode === "password" ? "is-active" : undefined}
          onClick={() => setMode("password")}
        >
          密码登录
        </button>
      </div>

      <form
        ref={codeFormRef}
        className="auth-form"
        onSubmit={handleCodeLogin}
        hidden={mode !== "code"}
      >
        <label className="auth-field">
          <span>邮箱</span>
          <input
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@qq.com"
            required
          />
        </label>
        <div className="auth-code-row">
          <label className="auth-field">
            <span>验证码</span>
            <input
              name="code"
              type="text"
              inputMode="numeric"
              pattern="[0-9]{6}"
              maxLength={6}
              autoComplete="one-time-code"
              placeholder="6 位验证码"
              required
            />
          </label>
          <button
            className="auth-code-button"
            type="button"
            onClick={sendCode}
            disabled={sending || countdown > 0}
          >
            {sending ? "发送中…" : countdown > 0 ? `重新发送 ${countdown}s` : "发送验证码"}
          </button>
        </div>
        <button className="auth-submit" type="submit" disabled={busy}>
          <span>{busy ? "处理中…" : "验证码登录"}</span>
          <span className="auth-submit__arrow" aria-hidden="true">→</span>
        </button>
        <p className="auth-status" role="status" aria-live="polite" data-state={codeStatus?.state}>
          {codeStatus?.message || ""}
        </p>
        <p className="auth-note">验证码只发送给已注册邮箱。新邮箱请先注册，验证码 10 分钟内有效。</p>
      </form>

      <form
        className="auth-form"
        onSubmit={handlePasswordLogin}
        hidden={mode !== "password"}
      >
        <label className="auth-field">
          <span>邮箱</span>
          <input
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            required
          />
        </label>
        <label className="auth-field">
          <span>密码</span>
          <input
            name="password"
            type="password"
            autoComplete="current-password"
            placeholder="至少 8 个字符"
            required
          />
        </label>
        <button className="auth-submit" type="submit" disabled={busy}>
          <span>{busy ? "处理中…" : "密码登录"}</span>
          <span className="auth-submit__arrow" aria-hidden="true">→</span>
        </button>
        <p className="auth-status" role="status" aria-live="polite" data-state={passwordStatus?.state}>
          {passwordStatus?.message || ""}
        </p>
      </form>

      <div className="auth-links">
        <p>还没有账号？<Link href="/register">注册</Link></p>
        <Link href="/contact">联系作品集</Link>
      </div>
    </>
  );
}
