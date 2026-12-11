import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/AuthShell";
import { VerifyEmailPanel } from "@/components/auth/VerifyEmailPanel";

export const metadata: Metadata = {
  title: "邮箱验证",
  description: "验证星火 SPARK 邮箱账户。",
  robots: { index: false, follow: false },
};

export default function VerifyEmailPage() {
  return (
    <AuthShell
      label="Email verification / 邮箱验证"
      title={<>邮箱<br />验证</>}
      lede="验证完成后，你的账户就可以登录。链接只能使用一次，并会在设定时间后失效。"
      panelLabel="邮箱验证结果"
      meta={[
        ["Token", "一次使用"],
        ["Storage", "仅存哈希"],
        ["Expiry", "24 小时"],
      ]}
    >
      <VerifyEmailPanel />
    </AuthShell>
  );
}
