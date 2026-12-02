"use client";

import * as React from "react";
import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUp, ArrowUpRight, Check, Copy } from "lucide-react";
import { cn } from "@/lib/utils";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

const FOOTER_STYLES = `
.cf-root {
  --cf-height: clamp(560px, 88svh, 760px);
  --cf-cream: #f6f4f0;
  --cf-paper: #fbf9f5;
  --cf-stone: #efe9df;
  --cf-stone-deep: #e8e0d4;
  --cf-ink: #171412;
  --cf-muted: #77716e;
  --cf-accent: #ff4829;
  -webkit-font-smoothing: antialiased;
}

.cf-curtain-shell {
  position: relative;
  height: var(--cf-height);
  clip-path: polygon(0% 0, 100% 0%, 100% 100%, 0 100%);
}

.cf-curtain-panel {
  position: fixed;
  bottom: 0;
  left: 0;
  z-index: 0;
  width: 100%;
  height: var(--cf-height);
  background: linear-gradient(
    180deg,
    var(--cf-stone) 0%,
    var(--cf-cream) 46%,
    var(--cf-stone-deep) 100%
  );
  color: var(--cf-ink);
}

.cf-dot-grid {
  background-image: radial-gradient(
    rgb(23 20 18 / 0.068) 1px,
    transparent 1px
  );
  background-size: 22px 22px;
}

@keyframes cf-breathe {
  0% {
    transform: translate(-50%, -50%) scale(1);
    opacity: 0.65;
  }
  100% {
    transform: translate(-50%, -50%) scale(1.12);
    opacity: 1;
  }
}

.cf-breathe-glow {
  animation: cf-breathe 8s ease-in-out infinite alternate;
  background: radial-gradient(
    circle,
    rgb(255 72 41 / 0.14) 0%,
    rgb(255 72 41 / 0.05) 38%,
    rgb(239 233 223 / 0) 70%
  );
}

@keyframes cf-marquee {
  from {
    transform: translateX(0);
  }
  to {
    transform: translateX(-50%);
  }
}

.cf-marquee-track {
  display: flex;
  width: max-content;
  will-change: transform;
  animation: cf-marquee 32s linear infinite;
}

@media (hover: hover) {
  .cf-marquee-wrap:hover .cf-marquee-track {
    animation-play-state: paused;
  }
}

@keyframes cf-heartbeat {
  0%, 100% {
    transform: scale(1);
  }
  15%, 45% {
    transform: scale(1.22);
  }
  30% {
    transform: scale(0.96);
  }
}

.cf-heart {
  display: inline-block;
  color: var(--cf-accent);
  animation: cf-heartbeat 2s cubic-bezier(0.25, 1, 0.5, 1) infinite;
}

.cf-glass-pill {
  background: linear-gradient(
    135deg,
    rgb(251 249 245 / 0.94),
    rgb(239 233 223 / 0.78)
  );
  border: 1px solid rgb(23 20 18 / 0.14);
  box-shadow:
    0 10px 24px -10px rgb(23 20 18 / 0.14),
    inset 0 1px 0 rgb(255 255 255 / 0.92),
    inset 0 -1px 0 rgb(23 20 18 / 0.05);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  transition:
    background 0.28s cubic-bezier(0.16, 1, 0.3, 1),
    border-color 0.28s cubic-bezier(0.16, 1, 0.3, 1),
    box-shadow 0.28s cubic-bezier(0.16, 1, 0.3, 1),
    color 0.28s cubic-bezier(0.16, 1, 0.3, 1);
}

.cf-glass-pill:hover {
  background: linear-gradient(
    135deg,
    #fbf9f5,
    rgb(246 244 240 / 0.92)
  );
  border-color: rgb(255 72 41 / 0.52);
  box-shadow:
    0 14px 30px -10px rgb(23 20 18 / 0.18),
    inset 0 1px 0 #ffffff,
    0 0 0 1px rgb(255 72 41 / 0.14);
}

.cf-watermark-text {
  background: linear-gradient(
    180deg,
    rgb(23 20 18 / 0.085) 0%,
    rgb(23 20 18 / 0.022) 100%
  );
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

@media (max-width: 767px), (max-height: 550px), (prefers-reduced-motion: reduce) {
  .cf-curtain-shell {
    height: auto;
    clip-path: none;
  }
  .cf-curtain-panel {
    position: relative;
    bottom: auto;
    left: auto;
    height: auto;
    min-height: 480px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .cf-breathe-glow,
  .cf-marquee-track,
  .cf-heart {
    animation: none !important;
  }
}
`;

export interface CinematicFooterLink {
  label: string;
  href: string;
  external?: boolean;
}

export interface CinematicFooterProps {
  brandMark?: string;
  brandWatermark?: string;
  eyebrow?: string;
  headline?: string;
  subheadline?: string;
  marqueeItems?: readonly string[];
  primaryHref?: string;
  primaryLabel?: string;
  email?: string;
  sectionLinks?: readonly CinematicFooterLink[];
  socialLinks?: readonly CinematicFooterLink[];
  copyrightName?: string;
  copyrightYear?: number;
  tagline?: string;
  className?: string;
}

function useMagneticMotion(
  ref: React.RefObject<HTMLAnchorElement | HTMLButtonElement | null>,
  strength: number
) {
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof window === "undefined") return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const finePointer = window.matchMedia(
      "(hover: hover) and (pointer: fine)"
    ).matches;

    if (reducedMotion || !finePointer) return;

    const handleMove = (e: Event) => {
      const mouse = e as globalThis.MouseEvent;
      const rect = el.getBoundingClientRect();
      const offsetX = mouse.clientX - (rect.left + rect.width / 2);
      const offsetY = mouse.clientY - (rect.top + rect.height / 2);

      gsap.to(el, {
        x: offsetX * strength,
        y: offsetY * strength,
        duration: 0.45,
        ease: "power3.out",
        overwrite: "auto",
      });
    };

    const handleLeave = () => {
      gsap.to(el, {
        x: 0,
        y: 0,
        duration: 0.65,
        ease: "elastic.out(1, 0.35)",
        overwrite: "auto",
      });
    };

    el.addEventListener("mousemove", handleMove);
    el.addEventListener("mouseleave", handleLeave);

    return () => {
      el.removeEventListener("mousemove", handleMove);
      el.removeEventListener("mouseleave", handleLeave);
      gsap.killTweensOf(el);
    };
  }, [ref, strength]);
}

interface MagneticPillProps {
  children: React.ReactNode;
  className?: string;
  strength?: number;
  href?: string;
  external?: boolean;
  onClick?: () => void;
  ariaLabel?: string;
}

function MagneticPill({
  children,
  className,
  strength = 0.28,
  href,
  external,
  onClick,
  ariaLabel,
}: MagneticPillProps) {
  const elRef = useRef<HTMLAnchorElement | HTMLButtonElement | null>(null);
  useMagneticMotion(elRef, strength);

  const sharedClassName = cn(
    "inline-flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff4829] focus-visible:ring-offset-2 focus-visible:ring-offset-[#efe9df]",
    className
  );

  if (href) {
    return (
      <a
        ref={elRef as React.RefObject<HTMLAnchorElement>}
        href={href}
        target={external ? "_blank" : undefined}
        rel={external ? "noopener noreferrer" : undefined}
        aria-label={ariaLabel}
        className={sharedClassName}
      >
        {children}
      </a>
    );
  }

  return (
    <button
      ref={elRef as React.RefObject<HTMLButtonElement>}
      type="button"
      onClick={onClick}
      aria-label={ariaLabel}
      className={sharedClassName}
    >
      {children}
    </button>
  );
}

const DEFAULT_MARQUEE_ITEMS = [
  "Full-Stack Engineering",
  "Next.js & TypeScript",
  "API Architecture",
  "Desktop-First Craft",
  "Production Scale",
] as const;

const DEFAULT_SECTION_LINKS: readonly CinematicFooterLink[] = [
  { label: "Home", href: "#top" },
  { label: "About", href: "#section-2" },
  { label: "Stack", href: "#section-3" },
  { label: "Projects", href: "#section-4" },
  { label: "Folio", href: "#section-5" },
  { label: "Craft", href: "#section-6" },
];

const DEFAULT_SOCIAL_LINKS: readonly CinematicFooterLink[] = [
  { label: "GitHub", href: "https://github.com", external: true },
  { label: "LinkedIn", href: "https://linkedin.com", external: true },
];

function MarqueeStar() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="mx-5 shrink-0 text-[#ff4829] sm:mx-7"
    >
      <path
        d="M12 2L14.6 9.4L22 12L14.6 14.6L12 22L9.4 14.6L2 12L9.4 9.4L12 2Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function CinematicFooter({
  brandMark = "MANOJ",
  brandWatermark = "MANOJ",
  eyebrow = "",
  headline = "Let's ship something built to last.",
  subheadline = "End-to-end TypeScript architecture, resilient backends, and deliberate interfaces.",
  marqueeItems = DEFAULT_MARQUEE_ITEMS,
  primaryHref = "#section-7",
  primaryLabel = "Start a project",
  email = "hello@manoj.dev",
  sectionLinks = DEFAULT_SECTION_LINKS,
  socialLinks = DEFAULT_SOCIAL_LINKS,
  copyrightName = "Manoj Kumar",
  copyrightYear = 2026,
  tagline = "Full-Stack Developer",
  className,
}: CinematicFooterProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const copyResetTimerRef = useRef<number | null>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    if (!wrapper || typeof window === "undefined") return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reducedMotion) return;

    const ctx = gsap.context(() => {
      const items = gsap.utils.toArray<HTMLElement>(".cf-stagger-item");
      if (items.length === 0) return;

      gsap.fromTo(
        items,
        { y: 20, opacity: 0.35, scale: 0.98 },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: 0.7,
          stagger: 0.06,
          ease: "power3.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: wrapper,
            start: "top 92%",
            once: true,
          },
        }
      );
    }, wrapper);

    const observer =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => ScrollTrigger.refresh())
        : null;
    observer?.observe(wrapper);

    return () => {
      observer?.disconnect();
      ctx.revert();
    };
  }, []);

  useEffect(() => {
    return () => {
      if (copyResetTimerRef.current !== null) {
        window.clearTimeout(copyResetTimerRef.current);
      }
    };
  }, []);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard?.writeText(email);
      setCopiedEmail(true);
      if (copyResetTimerRef.current !== null) {
        window.clearTimeout(copyResetTimerRef.current);
      }
      copyResetTimerRef.current = window.setTimeout(() => {
        setCopiedEmail(false);
      }, 2200);
    } catch {
      window.location.href = `mailto:${email}`;
    }
  };

  return (
    <div
      ref={wrapperRef}
      className={cn("cf-root cf-curtain-shell", className)}
    >
      <style>{FOOTER_STYLES}</style>

      <footer className="cf-curtain-panel flex flex-col justify-between overflow-hidden border-t border-[rgb(23_20_18_/_0.12)]">
        {/* Background dot drafting texture & vermilion glow */}
        <div
          className="cf-dot-grid pointer-events-none absolute inset-0 z-0 opacity-75"
          aria-hidden="true"
        />
        <div
          className="cf-breathe-glow pointer-events-none absolute left-1/2 top-[48%] z-0 h-[560px] w-[560px] max-w-[92vw] rounded-full blur-[54px] sm:h-[680px] sm:w-[680px]"
          aria-hidden="true"
        />

        {/* Top Seamless Engineering Marquee */}
        <div className="cf-marquee-wrap relative z-10 w-full overflow-hidden border-b border-[rgb(23_20_18_/_0.11)] bg-[rgb(251_249_245_/_0.72)] py-2.5 backdrop-blur-sm sm:py-3.5">
          <div className="cf-marquee-track">
            {[0, 1].map((dupIdx) => (
              <div
                key={dupIdx}
                className="flex shrink-0 items-center"
                aria-hidden={dupIdx === 1}
              >
                {marqueeItems.map((item) => (
                  <React.Fragment key={`${dupIdx}-${item}`}>
                    <span className="font-[family-name:var(--font-ibm-plex-mono)] text-[11px] font-medium tracking-[0.18em] text-[#171412] uppercase sm:text-xs">
                      {item}
                    </span>
                    <MarqueeStar />
                  </React.Fragment>
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* Center Editorial CTA Dock & Magnetic Pills */}
        <div className="relative z-20 mx-auto flex w-full max-w-[1280px] flex-1 flex-col items-center justify-center px-4 py-8 text-center sm:px-6 md:py-4">
          {/* Eyebrow */}
          {eyebrow ? (
            <div className="cf-stagger-item mb-3 inline-flex items-center gap-2 rounded-full border border-[rgb(23_20_18_/_0.14)] bg-[#fbf9f5] px-3.5 py-1 shadow-xs sm:mb-4">
              <span
                className="h-1.5 w-1.5 rounded-full bg-[#ff4829]"
                aria-hidden="true"
              />
              <span className="font-[family-name:var(--font-ibm-plex-mono)] text-[10px] font-medium tracking-[0.14em] text-[#77716e] uppercase sm:text-[11px]">
                {eyebrow}
              </span>
            </div>
          ) : null}

          {/* Headline */}
          <h2 className="cf-stagger-item max-w-[20ch] font-[family-name:var(--font-outfit)] text-[clamp(1.75rem,4vw,3.15rem)] font-bold leading-[1.08] tracking-[-0.03em] text-[#171412]">
            {headline}
          </h2>
          <p className="cf-stagger-item mt-2 max-w-[52ch] font-[family-name:var(--font-figtree)] text-xs text-[#77716e] sm:mt-3 sm:text-sm md:text-base">
            {subheadline}
          </p>

          {/* Primary Action Row */}
          <div className="cf-stagger-item mt-5 flex flex-wrap items-center justify-center gap-3 sm:mt-7 sm:gap-4">
            <MagneticPill
              href={primaryHref}
              strength={0.22}
              className="group h-11 gap-2.5 rounded-full border border-[#171412] bg-[#171412] px-6 font-[family-name:var(--font-figtree)] text-sm font-semibold text-[#fbf9f5] shadow-[0_14px_30px_-10px_rgba(23,20,18,0.34)] transition-colors hover:border-[#ff4829] hover:bg-[#ff4829] sm:h-[52px] sm:px-8 sm:text-[15px]"
            >
              <span>{primaryLabel}</span>
              <ArrowUpRight
                className="size-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </MagneticPill>

            <MagneticPill
              onClick={handleCopyEmail}
              strength={0.22}
              ariaLabel={`Copy email address ${email}`}
              className="cf-glass-pill group h-11 gap-2.5 rounded-full px-5 font-[family-name:var(--font-ibm-plex-mono)] text-xs font-medium text-[#171412] sm:h-[52px] sm:px-7 sm:text-[13px]"
            >
              {copiedEmail ? (
                <>
                  <Check className="size-4 text-[#ff4829]" aria-hidden="true" />
                  <span>Copied {email}</span>
                </>
              ) : (
                <>
                  <Copy
                    className="size-3.5 text-[#77716e] transition-colors group-hover:text-[#ff4829]"
                    aria-hidden="true"
                  />
                  <span>{email}</span>
                </>
              )}
            </MagneticPill>
          </div>

          {/* Secondary Navigation & Social Magnetic Pills */}
          <nav
            aria-label="Footer navigation and profiles"
            className="cf-stagger-item mt-4 flex max-w-[780px] flex-wrap items-center justify-center gap-2 sm:mt-6 sm:gap-2.5"
          >
            {sectionLinks.map((link) => (
              <MagneticPill
                key={link.href}
                href={link.href}
                strength={0.32}
                className="cf-glass-pill group h-8 gap-1.5 rounded-full px-3.5 font-[family-name:var(--font-ibm-plex-mono)] text-[11px] font-medium tracking-[0.04em] text-[#77716e] uppercase hover:text-[#171412] sm:h-9 sm:px-4"
              >
                <span
                  className="h-1 w-1 rounded-full bg-[#77716e]/40 transition-colors group-hover:bg-[#ff4829]"
                  aria-hidden="true"
                />
                <span>{link.label}</span>
              </MagneticPill>
            ))}

            {socialLinks.length > 0 ? (
              <span
                className="mx-1 hidden h-4 w-px bg-[rgb(23_20_18_/_0.14)] sm:inline-block"
                aria-hidden="true"
              />
            ) : null}

            {socialLinks.map((social) => (
              <MagneticPill
                key={social.label}
                href={social.href}
                external={social.external ?? true}
                strength={0.32}
                className="cf-glass-pill group h-8 gap-1 rounded-full px-3.5 font-[family-name:var(--font-figtree)] text-xs font-medium text-[#171412] sm:h-9 sm:px-4"
              >
                <span>{social.label}</span>
                <ArrowUpRight
                  className="size-3.5 text-[#77716e] transition-colors group-hover:text-[#ff4829]"
                  aria-hidden="true"
                />
              </MagneticPill>
            ))}
          </nav>
        </div>

        {/* Giant Editorial Wordmark Backdrop */}
        <div
          className="pointer-events-none relative z-[1] -mb-1 flex justify-center overflow-hidden px-4 pt-1 select-none md:absolute md:inset-x-0 md:bottom-8 md:mb-0 md:px-0 md:pt-0"
          aria-hidden="true"
        >
          <p className="cf-watermark-text font-[family-name:var(--font-inter)] text-[clamp(4.25rem,20vw,15rem)] font-black leading-[0.8] tracking-[-0.06em] uppercase">
            {brandWatermark}
            <span className="text-[rgb(255_72_41_/_0.18)]">.</span>
          </p>
        </div>

        {/* Bottom Meta Bar */}
        <div className="relative z-20 border-t border-[rgb(23_20_18_/_0.11)] bg-[rgb(251_249_245_/_0.58)] backdrop-blur-sm">
          <div className="mx-auto flex w-full max-w-[1440px] flex-col items-center justify-between gap-3 px-4 py-4 text-center sm:px-6 md:flex-row md:flex-wrap md:text-left lg:px-10">
            <div className="cf-stagger-item flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 md:justify-start">
              <span className="font-[family-name:var(--font-inter)] text-xs font-black tracking-[-0.04em] text-[#171412] uppercase sm:text-sm">
                {brandMark}
                <span className="text-[#ff4829]">.</span>
              </span>
              <span className="text-[#77716e]" aria-hidden="true">
                ·
              </span>
              <p className="font-[family-name:var(--font-ibm-plex-mono)] text-[11px] text-[#77716e] sm:text-xs">
                &copy; {copyrightYear} {copyrightName} · {tagline}
              </p>
            </div>

            <div className="cf-stagger-item inline-flex items-center gap-1.5 rounded-full border border-[rgb(23_20_18_/_0.11)] bg-[#fbf9f5] px-3.5 py-1">
              <span className="font-[family-name:var(--font-figtree)] text-xs font-medium text-[#77716e]">
                Crafted with
              </span>
              <span className="cf-heart text-sm leading-none" aria-hidden="true">
                ♥
              </span>
              <span className="font-[family-name:var(--font-figtree)] text-xs font-semibold text-[#171412]">
                {copyrightName}
              </span>
            </div>

            <div className="cf-stagger-item flex items-center justify-center">
              <MagneticPill
                href="#top"
                strength={0.28}
                ariaLabel="Back to top of page"
                className="cf-glass-pill group h-8 gap-1.5 rounded-full px-4 font-[family-name:var(--font-ibm-plex-mono)] text-[11px] font-medium text-[#171412] uppercase sm:h-9"
              >
                <span>Back to top</span>
                <ArrowUp
                  className="size-3.5 text-[#77716e] transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:text-[#ff4829]"
                  aria-hidden="true"
                />
              </MagneticPill>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
