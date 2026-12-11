"use client";

import { useRouter } from "next/navigation";
import { Icon } from "@/components/ui/Icon";

export function DetailBack() {
  const router = useRouter();

  function handleClick(event: React.MouseEvent<HTMLAnchorElement>) {
    event.preventDefault();
    if (window.history.length > 1) router.back();
    else router.push("/works");
  }

  return (
    <a className="detail__back" href="/works" onClick={handleClick}>
      <Icon name="arrowLeft" size={11} />
      返回作品集
    </a>
  );
}
