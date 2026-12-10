"use client";

export function BackToTop() {
  return (
    <button
      type="button"
      className="footer__top-button"
      onClick={() => {
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
      }}
    >
      返回顶部 ↑
    </button>
  );
}
