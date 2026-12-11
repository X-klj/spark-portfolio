"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";
import { site } from "@/data/site";
import { useAuth } from "@/components/auth/AuthProvider";
import { MobileMenu } from "./MobileMenu";

export function SiteHeader() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const { user } = useAuth();
  const worksActive = pathname === "/works" || pathname.startsWith("/works/");
  const aboutActive = pathname === "/about";
  const contactActive = pathname === "/contact";
  const accountActive = pathname === "/account";
  const authHref = user ? "/account" : "/login";

  return (
    <header className={cn("site-header", scrolled && "is-scrolled")} id="siteHeader">
      <div className="wrap site-header__inner">
        <Link className="brand" href="/" aria-label={`${site.name} 首页`}>
          <span className="brand__mark">{site.name}</span>
          <span className="brand__cn">{site.nameCn}</span>
        </Link>

        <nav className="site-nav" aria-label="主导航">
          <Link
            className="nav-link"
            href="/works"
            aria-current={worksActive ? "page" : undefined}
          >
            <span className="nav-link__cn">作品集</span>
            <span className="nav-link__en">Works</span>
          </Link>
          <Link
            className="nav-link"
            href="/about"
            aria-current={aboutActive ? "page" : undefined}
          >
            <span className="nav-link__cn">关于</span>
            <span className="nav-link__en">About</span>
          </Link>
          <Link
            className="nav-link"
            href="/contact"
            aria-current={contactActive ? "page" : undefined}
          >
            <span className="nav-link__cn">联系</span>
            <span className="nav-link__en">Contact</span>
          </Link>
          {user ? (
            <Link className="nav-link nav-link--auth" href="/upload">
              <span className="nav-link__cn">上传</span>
              <span className="nav-link__en">Upload</span>
            </Link>
          ) : null}
          <Link
            className="nav-link nav-link--auth"
            href={authHref}
            aria-current={accountActive ? "page" : undefined}
          >
            <span className="nav-link__cn">{user ? "账户" : "登录"}</span>
            <span className="nav-link__en">{user ? "Account" : "Login"}</span>
          </Link>
        </nav>

        <MobileMenu worksActive={worksActive} aboutActive={aboutActive} />
      </div>
    </header>
  );
}
