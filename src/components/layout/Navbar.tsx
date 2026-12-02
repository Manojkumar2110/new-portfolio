"use client";

import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { PORTFOLIO_SECTIONS } from "@/config/sections";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/cn";

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const enabledSections = PORTFOLIO_SECTIONS.filter((section) => section.enabled);

  useEffect(() => {
    if (!mobileOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileOpen]);

  return (
    <header className="sticky top-0 z-50 border-b border-zinc-200/80 bg-white/85 backdrop-blur-md dark:border-zinc-800/80 dark:bg-zinc-950/85">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between px-4 sm:px-6 lg:h-20 lg:px-10">
        <a
          href="#top"
          className="text-base font-semibold tracking-tight text-zinc-950 transition-opacity hover:opacity-80 lg:text-lg dark:text-zinc-50"
        >
          {siteConfig.name}
        </a>

        {/* Desktop-first primary navigation */}
        <nav aria-label="Primary navigation" className="hidden items-center gap-1 lg:flex">
          {enabledSections.map((section) => (
            <a
              key={section.id}
              href={section.href}
              className="rounded-lg px-3.5 py-2 text-sm font-medium text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-zinc-50"
            >
              {section.label}
            </a>
          ))}
        </nav>

        {/* Mobile menu toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-controls="mobile-navigation"
          aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
          className="inline-flex size-10 items-center justify-center rounded-lg border border-zinc-200 text-zinc-700 transition-colors hover:bg-zinc-100 lg:hidden dark:border-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-900"
        >
          {mobileOpen ? <X className="size-5" aria-hidden="true" /> : <Menu className="size-5" aria-hidden="true" />}
        </button>
      </div>

      {/* Mobile navigation drawer */}
      <nav
        id="mobile-navigation"
        aria-label="Mobile navigation"
        className={cn(
          "border-t border-zinc-200/80 bg-white px-4 py-3 lg:hidden dark:border-zinc-800/80 dark:bg-zinc-950",
          mobileOpen ? "block" : "hidden"
        )}
      >
        <ul className="flex flex-col gap-1">
          {enabledSections.map((section) => (
            <li key={section.id}>
              <a
                href={section.href}
                onClick={() => setMobileOpen(false)}
                className="block rounded-lg px-3 py-2.5 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-100 hover:text-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-900 dark:hover:text-zinc-50"
              >
                {section.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
