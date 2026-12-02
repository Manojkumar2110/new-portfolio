"use client";

import { useEffect } from "react";

/**
 * Provides smooth hash-anchor navigation on link click without enabling global CSS
 * `html { scroll-behavior: smooth }`, which fights GSAP ScrollTrigger snap animations.
 */
export function SmoothAnchorLinks() {
  useEffect(() => {
    let timer = 0;

    const handleClick = (e: MouseEvent) => {
      if (
        e.defaultPrevented ||
        e.button !== 0 ||
        e.metaKey ||
        e.ctrlKey ||
        e.shiftKey ||
        e.altKey
      ) {
        return;
      }

      const target = e.target as Element | null;
      const anchor = target?.closest?.('a[href^="#"]') as HTMLAnchorElement | null;
      if (!anchor) return;

      const rawHref = anchor.getAttribute("href");
      if (!rawHref || rawHref === "#") return;

      const id = rawHref.slice(1);
      const dest =
        id === "top"
          ? document.documentElement
          : document.getElementById(decodeURIComponent(id));
      if (!dest) return;

      e.preventDefault();
      const reduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;
      const top =
        id === "top"
          ? 0
          : dest.getBoundingClientRect().top + window.scrollY;

      document.documentElement.dataset.anchorScrolling = "1";
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        delete document.documentElement.dataset.anchorScrolling;
      }, 950);

      window.history.pushState(null, "", rawHref);
      window.scrollTo({
        top,
        behavior: reduced ? "auto" : "smooth",
      });
    };

    document.addEventListener("click", handleClick);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("click", handleClick);
      delete document.documentElement.dataset.anchorScrolling;
    };
  }, []);

  return null;
}
