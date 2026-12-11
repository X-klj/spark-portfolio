"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { authAssetUrl, authErrorMessage, authFetch } from "@/lib/auth-api";
import { useAuth } from "./AuthProvider";

export function AccountPanel() {
  const router = useRouter();
  const { user, loading, logout, refresh } = useAuth();
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const [avatarBusy, setAvatarBusy] = useState(false);
  const [avatarStatus, setAvatarStatus] = useState("");
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [nameValue, setNameValue] = useState("");
  const [nameBusy, setNameBusy] = useState(false);
  const [nameStatus, setNameStatus] = useState("");
  const [editingName, setEditingName] = useState(false);
  const nameInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
  }, [loading, user, router]);

  useEffect(() => {
    if (user) setNameValue(user.name ?? "");
  }, [user?.id, user?.name]);

  useEffect(() => {
    if (!editingName) return;
    nameInputRef.current?.focus();
    nameInputRef.current?.select();
  }, [editingName]);

  function startEditingName() {
    setNameValue(user?.name ?? "");
    setNameStatus("");
    setEditingName(true);
  }

  function cancelEditingName() {
    setNameValue(user?.name ?? "");
    setNameStatus("");
    setEditingName(false);
  }

  async function handleNameSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNameBusy(true);
    setNameStatus("正在保存…");

    try {
      await authFetch("/api/auth/profile", {
        method: "PATCH",
        body: JSON.stringify({ name: nameValue.trim() }),
      });
      await refresh();
      setNameStatus("名称已更新");
      setEditingName(false);
    } catch (error) {
      setNameStatus(authErrorMessage(error));
    } finally {
      setNameBusy(false);
    }
  }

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

  async function handleAvatarChange(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) return;

    const allowed = ["image/jpeg", "image/png", "image/webp"];
    if (!allowed.includes(file.type)) {
      setAvatarStatus("头像只支持 JPG、PNG 或 WebP");
      input.value = "";
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setAvatarStatus("头像不能超过 2MB");
      input.value = "";
      return;
    }

    const preview = URL.createObjectURL(file);
    setAvatarPreview(preview);
    setAvatarBusy(true);
    setAvatarStatus("正在上传头像…");

    try {
      const formData = new FormData();
      formData.append("avatar", file);
      await authFetch("/api/auth/avatar", {
        method: "POST",
        body: formData,
      });
      await refresh();
      setAvatarStatus("头像已更新");
    } catch (error) {
      setAvatarStatus(authErrorMessage(error));
    } finally {
      URL.revokeObjectURL(preview);
      setAvatarPreview(null);
      setAvatarBusy(false);
      input.value = "";
    }
  }

  async function handleRemoveAvatar() {
    setAvatarBusy(true);
    setAvatarStatus("正在移除头像…");
    try {
      await authFetch("/api/auth/avatar", { method: "DELETE" });
      await refresh();
      setAvatarStatus("头像已移除");
    } catch (error) {
      setAvatarStatus(authErrorMessage(error));
    } finally {
      setAvatarBusy(false);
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

  const avatarSrc = avatarPreview || authAssetUrl(user.avatarUrl);
  const fallback = (user.name || user.email).trim().charAt(0).toUpperCase();

  return (
    <>
      <p className="auth-panel__label mono-label">Account / 账户</p>
      <h2 className="auth-panel__title">你的账户</h2>
      <p className="auth-panel__copy">你好，{user.name || user.email}。</p>

      <div className="account-name">
        <span className="mono-label">显示名称</span>
        {editingName ? (
          <form className="account-name__edit" onSubmit={handleNameSubmit}>
            <label className="auth-field">
              <span>修改名称</span>
              <input
                ref={nameInputRef}
                name="name"
                type="text"
                autoComplete="name"
                placeholder="怎么称呼你"
                maxLength={80}
                value={nameValue}
                onChange={(event) => setNameValue(event.target.value)}
              />
            </label>
            <button className="auth-submit auth-submit--compact" type="submit" disabled={nameBusy}>
              <span>{nameBusy ? "修改中…" : "修改名称"}</span>
            </button>
            <button
              className="account-name__cancel"
              type="button"
              onClick={cancelEditingName}
              disabled={nameBusy}
            >
              取消
            </button>
            <p className="auth-status" role="status" aria-live="polite">
              {nameStatus}
            </p>
          </form>
        ) : (
          <div className="account-name__view">
            <button
              className="account-name__display"
              type="button"
              title="双击修改名称"
              aria-label="双击修改显示名称"
              onDoubleClick={startEditingName}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  startEditingName();
                }
              }}
            >
              <span className="account-name__value">{user.name || "未设置名称"}</span>
              <span className="account-name__hint">双击修改</span>
            </button>
            <p className="auth-status" role="status" aria-live="polite">
              {nameStatus}
            </p>
          </div>
        )}
      </div>

      <div className="account-avatar">
        <div className="account-avatar__frame">
          {avatarSrc ? (
            <img src={avatarSrc} alt="用户头像" />
          ) : (
            <span aria-hidden="true">{fallback || "星"}</span>
          )}
        </div>
        <div className="account-avatar__controls">
          <p className="mono-label">Avatar / 头像</p>
          <div className="account-avatar__actions">
            <label className="avatar-upload">
              {avatarBusy ? "上传中…" : "更换头像"}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleAvatarChange}
                disabled={avatarBusy}
              />
            </label>
            {user.avatarUrl ? (
              <button type="button" onClick={handleRemoveAvatar} disabled={avatarBusy}>
                移除头像
              </button>
            ) : null}
          </div>
          <p className="avatar-status" role="status" aria-live="polite">
            {avatarStatus}
          </p>
        </div>
      </div>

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
        <Link className="auth-link" href="/upload">上传作品</Link>
        <button type="button" onClick={handleLogout} disabled={busy}>
          {busy ? "处理中…" : "退出登录"}
        </button>
        <Link className="auth-link" href="/">返回作品集</Link>
      </div>
      <p className="auth-status" role="status" aria-live="polite">{status}</p>
    </>
  );
}
