import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/AuthShell";
import { LoginForm } from "@/components/auth/LoginForm";

export const metadata: Metadata = {
  title: "登录",
  description: "使用 QQ 邮箱验证码或密码登录星火 SPARK 作品档案。",
  alternates: { canonical: "/login" },
  robots: { index: false, follow: false },
};

export default function LoginPage() {
  return (
    <AuthShell
      label="Account / 登录"
      title={<>登录<br />星火</>}
      lede="使用 QQ 邮箱验证码，或使用密码进入你的作品档案。验证码会发送到你的邮箱。"
      panelLabel="登录账户"
      meta={[
        ["Account", "邮箱账户"],
        ["Code", "10 分钟"],
        ["Session", "HttpOnly"],
      ]}
    >
      <LoginForm />
    </AuthShell>
  );
}
