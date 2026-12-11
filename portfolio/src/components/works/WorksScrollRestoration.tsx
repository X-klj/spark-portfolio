"use client";

import { useEffect } from "react";

const SCROLL_KEY = "spark:works-scroll";
const RETURN_KEY = "spark:works-return";

export function WorksScrollRestoration() {
  useEffect(() => {
    const restoreIfNeeded = () => {
      try {
        const shouldRestore = sessionStorage.getItem(RETURN_KEY) === "1";
        const saved = Number(sessionStorage.getItem(SCROLL_KEY) ?? "0");

        if (shouldRestore && Number.isFinite(saved) && saved > 0) {
          const restore = () => window.scrollTo({ top: saved, left: 0, behavior: "auto" });
          requestAnimationFrame(() => {
            restore();
            window.setTimeout(restore, 150);
          });
          sessionStorage.removeItem(RETURN_KEY);
        }
      } catch {
        // Scroll restoration is progressive enhancement.
      }
    };

    restoreIfNeeded();

    let ticking = false;

    const saveScroll = () => {
      try {
        sessionStorage.setItem(SCROLL_KEY, String(window.scrollY));
      } catch {
        // Ignore storage failures.
      }
    };

    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        saveScroll();
        ticking = false;
      });
    };

    const onClick = (event: MouseEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) return;

      const link = target.closest<HTMLAnchorElement>('a[href^="/works/"]');
      if (!link) return;
      if (link.getAttribute("href") === "/works") return;

      try {
        sessionStorage.setItem(SCROLL_KEY, String(window.scrollY));
        sessionStorage.setItem(RETURN_KEY, "1");
      } catch {
        // Ignore storage failures.
      }
    };

    const onPageShow = (event: PageTransitionEvent) => {
      if (event.persisted) restoreIfNeeded();
    };
    const onPopState = () => restoreIfNeeded();

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pagehide", saveScroll);
    window.addEventListener("pageshow", onPageShow);
    window.addEventListener("popstate", onPopState);
    document.addEventListener("click", onClick, true);

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pagehide", saveScroll);
      window.removeEventListener("pageshow", onPageShow);
      window.removeEventListener("popstate", onPopState);
      document.removeEventListener("click", onClick, true);
    };
  }, []);

  return null;
}
