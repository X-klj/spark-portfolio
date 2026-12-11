"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { site } from "@/data/site";
import { useAuth } from "@/components/auth/AuthProvider";

export function MobileMenu({
  worksActive,
  aboutActive,
}: {
  worksActive: boolean;
  aboutActive: boolean;
}) {
  const pathname = usePathname();
  const { user } = useAuth();
  const contactActive = pathname === "/contact";
  const accountActive = pathname === "/account";
  const authHref = user ? "/account" : "/login";
  const dialogRef = useRef<HTMLDialogElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (dialogRef.current?.open) dialogRef.current.close();
  }, [pathname]);

  useEffect(() => {
    return () => document.body.classList.remove("is-locked");
  }, []);

  function openMenu() {
    const dialog = dialogRef.current;
    if (!dialog) return;
    setOpen(true);
    dialog.showModal();
    document.body.classList.add("is-locked");
    requestAnimationFrame(() => {
      dialog.querySelector<HTMLElement>("[data-close-menu]")?.focus();
    });
  }

  function closeMenu() {
    dialogRef.current?.close();
  }

  function handleClose() {
    setOpen(false);
    document.body.classList.remove("is-locked");
    toggleRef.current?.focus();
  }

  return (
    <>
      <button
        ref={toggleRef}
        className="menu-toggle"
        type="button"
        aria-haspopup="dialog"
        aria-controls="siteMenu"
        aria-expanded={open}
        aria-label="打开站点菜单"
        onClick={openMenu}
      >
        <span className="menu-toggle__lines" aria-hidden="true">
          <span />
          <span />
        </span>
        菜单
      </button>

      <dialog
        ref={dialogRef}
        className="menu-dialog"
        id="siteMenu"
        aria-label="站点菜单"
        onClose={handleClose}
      >
        <div className="menu-dialog__inner">
          <div className="menu-dialog__bar">
            <span className="menu-dialog__brand">{site.name}</span>
            <button
              className="menu-close"
              type="button"
              data-close-menu
              onClick={closeMenu}
            >
              关闭 <span aria-hidden="true">×</span>
            </button>
          </div>
          <nav className="menu-dialog__nav" aria-label="移动端导航">
            <Link className="menu-link" href="/" onClick={closeMenu}>
              <span className="menu-link__cn">首页</span>
              <span className="menu-link__en">Index</span>
            </Link>
            <Link
              className="menu-link"
              href="/works"
              aria-current={worksActive ? "page" : undefined}
              onClick={closeMenu}
            >
              <span className="menu-link__cn">作品集</span>
              <span className="menu-link__en">Works</span>
            </Link>
            <Link
              className="menu-link"
              href="/about"
              aria-current={aboutActive ? "page" : undefined}
              onClick={closeMenu}
            >
              <span className="menu-link__cn">关于</span>
              <span className="menu-link__en">About</span>
            </Link>
            <Link
              className="menu-link"
              href="/contact"
              aria-current={contactActive ? "page" : undefined}
              onClick={closeMenu}
            >
              <span className="menu-link__cn">联系</span>
              <span className="menu-link__en">Contact</span>
            </Link>
            {user ? (
              <Link className="menu-link menu-link--auth" href="/upload" onClick={closeMenu}>
                <span className="menu-link__cn">上传作品</span>
                <span className="menu-link__en">Upload</span>
              </Link>
            ) : null}
            <Link
              className="menu-link menu-link--auth"
              href={authHref}
              aria-current={accountActive ? "page" : undefined}
              onClick={closeMenu}
            >
              <span className="menu-link__cn">{user ? "账户" : "登录"}</span>
              <span className="menu-link__en">{user ? "Account" : "Login"}</span>
            </Link>
          </nav>
          <div className="menu-dialog__foot">
            <span className="mono-label">Email</span>
            <a href={`mailto:${site.email}`} onClick={closeMenu}>
              {site.email}
            </a>
          </div>
        </div>
      </dialog>
    </>
  );
}
