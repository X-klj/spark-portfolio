"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { authErrorMessage, authFetch } from "@/lib/auth-api";

type State = {
  status: "loading" | "success" | "error";
  message: string;
};

export function VerifyEmailPanel() {
  const started = useRef(false);
  const [state, setState] = useState<State>({
    status: "loading",
    message: "正在验证你的邮箱…",
  });

  useEffect(() => {
    if (started.current) return;
    started.current = true;

    const token = new URLSearchParams(window.location.search).get("token");
    if (!token) {
      setState({ status: "error", message: "验证链接缺少 token，请重新发送验证邮件。" });
      return;
    }

    authFetch(`/api/auth/verify-email?token=${encodeURIComponent(token)}`)
      .then(() => {
        setState({ status: "success", message: "邮箱验证成功。现在可以登录了。" });
      })
      .catch((error) => {
        setState({ status: "error", message: authErrorMessage(error) });
      });
  }, []);

  return (
    <>
      <p className="auth-panel__label mono-label">Email / 邮箱</p>
      <h2 className="auth-panel__title">邮箱验证</h2>
      <div className="auth-result">
        <span className="auth-result__mark" aria-hidden="true">
          {state.status === "loading" ? "…" : state.status === "success" ? "✓" : "!"}
        </span>
        <p className="auth-result__text" role="status" aria-live="polite">
          {state.message}
        </p>
        <div className="auth-result__actions">
          <Link className="auth-link" href="/login">前往登录</Link>
          <Link className="auth-link" href="/register">重新注册</Link>
        </div>
      </div>
    </>
  );
}
