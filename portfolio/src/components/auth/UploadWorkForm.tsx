"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { authErrorMessage, authFetch } from "@/lib/auth-api";
import type { Work } from "@/types/work";
import { useAuth } from "./AuthProvider";

export function UploadWorkForm() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const [coverPreview, setCoverPreview] = useState<string | null>(null);
  const [workType, setWorkType] = useState("image");

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
  }, [loading, user, router]);

  function handleCoverChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    if (coverPreview) URL.revokeObjectURL(coverPreview);
    setCoverPreview(file ? URL.createObjectURL(file) : null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!event.currentTarget.reportValidity()) return;

    setBusy(true);
    setStatus("正在上传作品…");

    try {
      const formData = new FormData(event.currentTarget);
      const data = await authFetch<{ work: Work }>("/api/works", {
        method: "POST",
        body: formData,
      });
      router.push(`/works/${data.work.slug}`);
    } catch (error) {
      setStatus(authErrorMessage(error));
      setBusy(false);
    }
  }

  if (loading || !user) {
    return (
      <>
        <p className="auth-panel__label mono-label">Upload / 上传</p>
        <h2 className="auth-panel__title">读取账户</h2>
        <p className="auth-panel__copy">上传作品需要先登录。</p>
      </>
    );
  }

  return (
    <>
      <p className="auth-panel__label mono-label">Upload / 上传</p>
      <h2 className="auth-panel__title">上传作品</h2>
      <p className="auth-panel__copy">
        登录账户：{user.name || user.email}。上传后会进入作品集，并归属当前账户。
      </p>

      <form className="auth-form upload-form" onSubmit={handleSubmit}>
        <div className="auth-mode upload-mode" role="tablist" aria-label="上传类型">
          {[
            ["image", "图像作品"],
            ["video", "视频作品"],
            ["series", "系列作品"],
          ].map(([value, label]) => (
            <button
              key={value}
              type="button"
              role="tab"
              aria-selected={workType === value}
              className={workType === value ? "is-active" : undefined}
              onClick={() => setWorkType(value)}
            >
              {label}
            </button>
          ))}
        </div>
        <input type="hidden" name="type" value={workType} />

        <div className="upload-grid">
          <label className="auth-field">
            <span>标题 *</span>
            <input name="title" type="text" maxLength={160} required placeholder="作品标题" />
          </label>
          <label className="auth-field">
            <span>英文标题</span>
            <input name="titleEn" type="text" maxLength={160} placeholder="English title" />
          </label>
          <label className="auth-field">
            <span>年份 *</span>
            <input name="year" type="number" min={1900} max={2100} defaultValue={new Date().getFullYear()} required />
          </label>
          <label className="auth-field">
            <span>比例 *</span>
            <select name="aspect" defaultValue="landscape">
              <option value="landscape">横向</option>
              <option value="portrait">纵向</option>
              <option value="square">方形</option>
            </select>
          </label>
          <label className="auth-field">
            <span>精选</span>
            <select name="featured" defaultValue="false">
              <option value="false">否</option>
              <option value="true">是</option>
            </select>
          </label>
          <label className="auth-field auth-field--full">
            <span>摘要 *</span>
            <input name="summary" type="text" maxLength={500} required placeholder="一句话描述这件作品" />
          </label>
          <label className="auth-field auth-field--full">
            <span>描述（每行一段）</span>
            <textarea name="description" rows={5} maxLength={10000} placeholder="第一段&#10;第二段" />
          </label>
          <label className="auth-field auth-field--full">
            <span>提示词</span>
            <textarea
              name="prompt"
              rows={4}
              maxLength={10000}
              placeholder="生成这件作品时使用的提示词、参数或视觉命题"
            />
          </label>
          <label className="auth-field">
            <span>标签（逗号分隔）</span>
            <input name="tags" type="text" placeholder="生成图像, 系列, 暗黑" />
          </label>
          <label className="auth-field">
            <span>工具（逗号分隔）</span>
            <input name="tools" type="text" placeholder="ComfyUI, Photoshop" />
          </label>
          <p className="auth-note upload-mode-note">
            {workType === "video"
              ? "视频作品：只需上传 MP4 / WebM 视频文件，不限大小；封面会自动从视频中截取。"
              : "图像 / 系列作品：请上传封面图，作品图片可选。"}
          </p>
          {workType !== "video" ? (
            <label className="auth-field auth-field--full">
              <span>封面图 *</span>
              <input
                className="auth-file"
                name="cover"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                required
                onChange={handleCoverChange}
              />
            </label>
          ) : null}
          {workType === "video" ? (
            <label className="auth-field auth-field--full">
              <span>视频文件 *</span>
              <input
                className="auth-file"
                name="video"
                type="file"
                accept="video/mp4,video/webm"
                required
              />
            </label>
          ) : null}
          {workType !== "video" ? (
            <label className="auth-field auth-field--full">
              <span>作品图片（可选，多选）</span>
              <input
                className="auth-file"
                name="media"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
              />
            </label>
          ) : null}
        </div>

        {coverPreview && workType !== "video" ? (
          <div className="upload-preview">
            <img src={coverPreview} alt="封面预览" />
            <span className="mono-label">Cover preview</span>
          </div>
        ) : null}

        <button className="auth-submit" type="submit" disabled={busy}>
          <span>{busy ? "上传中…" : "上传作品"}</span>
          <span className="auth-submit__arrow" aria-hidden="true">→</span>
        </button>
        <p className="auth-status" role="status" aria-live="polite">{status}</p>
        <p className="auth-note">
          图像封面支持 JPG / PNG / WebP，单张最大 10MB；视频支持 MP4 / WebM，不限大小。
          视频无需另外上传封面或图片，系统会自动截取视频画面作为封面。
          作品和提示词会归属当前登录账户，可在详情页删除。
        </p>
      </form>
    </>
  );
}
