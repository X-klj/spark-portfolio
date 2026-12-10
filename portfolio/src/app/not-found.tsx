import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/ui/Icon";

export const metadata: Metadata = {
  title: "404",
};

export default function NotFound() {
  return (
    <div className="view">
      <div className="wrap notfound">
        <p className="notfound__code" aria-hidden="true">
          404
        </p>
        <p className="notfound__label mono-label">404 / Not Found</p>
        <div className="notfound__body">
          <h1 className="notfound__title" id="view-title">
            这条路径不在档案里
          </h1>
          <p className="notfound__text">
            页面可能已被移动，或从未存在。回到作品集，或从首页重新开始。
          </p>
          <div className="notfound__links">
            <Link className="notfound__link" href="/">
              返回首页 <Icon name="arrowRight" size={12} />
            </Link>
            <Link className="notfound__link" href="/works">
              作品集 <Icon name="arrowRight" size={12} />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
