"use client";

import { useState, type FormEvent } from "react";
import { site } from "@/data/site";
import { Icon } from "@/components/ui/Icon";

const types = ["图像委托", "动态影像", "展览 / 放映", "品牌合作", "其他"];

export function ContactForm() {
  const [status, setStatus] = useState("");
  const [copied, setCopied] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const data = new FormData(event.currentTarget);
    const name = String(data.get("name") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();
    const type = String(data.get("type") ?? types[0]);
    const budget = String(data.get("budget") ?? "").trim();
    const message = String(data.get("message") ?? "").trim();

    const subject = `项目询问 / ${name || "新联系"}`;
    const body = [
      `姓名：${name}`,
      `邮箱：${email}`,
      `类型：${type}`,
      `预算 / 时间：${budget || "未填写"}`,
      "",
      message,
    ].join("\n");

    window.location.href = `mailto:${site.email}?subject=${encodeURIComponent(
      subject
    )}&body=${encodeURIComponent(body)}`;
    setStatus("已打开邮件客户端。如果没有弹出，请直接复制邮箱。");
  }

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(site.email);
      setCopied(true);
      setStatus("邮箱已复制。");
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setStatus(`复制失败，请手动复制：${site.email}`);
    }
  }

  return (
    <form className="inquiry" onSubmit={handleSubmit}>
      <div className="inquiry__head">
        <p className="mono-label">Inquiry / 项目询问</p>
        <p>
          带 * 为必填。提交后会打开你的邮件客户端，本站不会保存或上传表单内容。
        </p>
      </div>

      <div className="inquiry__grid">
        <label className="field">
          <span>姓名 *</span>
          <input
            name="name"
            type="text"
            autoComplete="name"
            placeholder="怎么称呼你"
            required
          />
        </label>

        <label className="field">
          <span>邮箱 *</span>
          <input
            name="email"
            type="email"
            autoComplete="email"
            placeholder="name@example.com"
            required
          />
        </label>

        <label className="field">
          <span>项目类型</span>
          <select name="type" defaultValue={types[0]}>
            {types.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </label>

        <label className="field">
          <span>预算 / 时间</span>
          <input
            name="budget"
            type="text"
            placeholder="可选"
          />
        </label>

        <label className="field field--full">
          <span>想聊什么 *</span>
          <textarea
            name="message"
            rows={6}
            placeholder="项目背景、展览计划，或者只是一句你好。"
            required
          />
        </label>
      </div>

      <div className="inquiry__foot">
        <button className="inquiry__submit" type="submit">
          生成邮件 <Icon name="arrowUpRight" size={14} />
        </button>
        <button className="inquiry__copy" type="button" onClick={copyEmail}>
          {copied ? "已复制" : "复制邮箱"}
        </button>
      </div>

      <p className="inquiry__status" aria-live="polite">
        {status}
      </p>
    </form>
  );
}
