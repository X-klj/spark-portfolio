import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/AuthShell";
import { UploadWorkForm } from "@/components/auth/UploadWorkForm";

export const metadata: Metadata = {
  title: "上传作品",
  description: "登录后上传图像、影像或系列作品。",
  robots: { index: false, follow: false },
};

export default function UploadPage() {
  return (
    <AuthShell
      label="Upload / 上传"
      title={<>上传<br />作品</>}
      lede="上传图像、影像或系列作品。视频只需上传文件，封面会自动截取。"
      panelLabel="上传作品"
      meta={[
        ["Access", "登录用户"],
        ["Media", "图片 10MB / 视频 100MB"],
        ["Ownership", "仅本人可删除"],
      ]}
    >
      <UploadWorkForm />
    </AuthShell>
  );
}
