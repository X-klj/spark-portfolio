import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/AuthShell";
import { AccountPanel } from "@/components/auth/AccountPanel";

export const metadata: Metadata = {
  title: "账户",
  description: "查看星火 SPARK 账户信息。",
  alternates: { canonical: "/account" },
  robots: { index: false, follow: false },
};

export default function AccountPage() {
  return (
    <AuthShell
      label="Account / 账户"
      title={<>你的账户<br />已经点亮</>}
      lede="这里是你登录后的账户界面。后续可以继续接入作品管理、项目询问和收藏功能。"
      panelLabel="账户信息"
      meta={[
        ["Status", "已登录"],
        ["Session", "服务端会话"],
        ["Cookie", "HttpOnly"],
      ]}
    >
      <AccountPanel />
    </AuthShell>
  );
}
