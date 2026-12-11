import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/AuthShell";
import { RegisterForm } from "@/components/auth/RegisterForm";

export const metadata: Metadata = {
  title: "注册",
  description: "创建星火 SPARK 邮箱账户。",
  alternates: { canonical: "/register" },
  robots: { index: false, follow: false },
};

export default function RegisterPage() {
  return (
    <AuthShell
      label="Account / 注册"
      title={<>注册<br />星火</>}
      lede="创建一个邮箱账户，保存你的作品档案与后续合作记录。注册后会发送邮箱验证邮件。"
      panelLabel="注册账户"
      meta={[
        ["Register", "邮箱注册"],
        ["Verify", "邮件验证"],
        ["Privacy", "不公开邮箱"],
      ]}
    >
      <RegisterForm />
    </AuthShell>
  );
}
