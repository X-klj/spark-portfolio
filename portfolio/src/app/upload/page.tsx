import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/AuthShell";
import { UploadWorkForm } from "@/components/auth/UploadWorkForm";

export const metadata: Metadata = {
  title: "上传作品",
  description: "登录后上传新的图像或系列作品。",
  robots: { index: false, follow: false },
};

export default function UploadPage() {
  return (
    <AuthShell
      label="Upload / 上传"
      title={<>上传<br />作品</>}
      lede="上传新的图像或系列作品。作品会写入档案，并归属当前登录账户。"
      panelLabel="上传作品"
      meta={[
        ["Access", "登录用户"],
        ["Cover", "最大 10MB"],
        ["Ownership", "仅本人可删除"],
      ]}
    >
      <UploadWorkForm />
    </AuthShell>
  );
}
