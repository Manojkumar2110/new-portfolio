"use client";

import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import { ArrowUpRight, X } from "lucide-react";
import {
  CRAFT_ICON_MAP,
  section6Cards,
  type CraftCardItem,
} from "@/data/section6";

export type AnimationPhase = "scatter" | "line" | "circle" | "bottom-strip";

export interface ScrollMorphHeroProps {
  id?: string;
  cards?: CraftCardItem[];
  eyebrow?: string;
  introTitle?: string;
  introHint?: string;
  arcTitle?: string;
  arcSubtitle?: string;
  className?: string;
}

const CARD_WIDTH = 66;
const CARD_HEIGHT = 94;

const lerp = (start: number, end: number, t: number) =>
  start * (1 - t) + end * t;

/** Deterministic scatter offsets so SSR and client initial coordinates stay identical. */
function deterministicScatter(index: number) {
  const s1 = Math.sin((index + 1) * 12.9898) * 43758.5453;
  const s2 = Math.sin((index + 1) * 78.233) * 12345.6789;
  const s3 = Math.sin((index + 1) * 45.164) * 29834.1273;
  const u1 = s1 - Math.floor(s1);
  const u2 = s2 - Math.floor(s2);
  const u3 = s3 - Math.floor(s3);
  return {
    x: (u1 - 0.5) * 1280,
    y: (u2 - 0.5) * 860,
    rotation: (u3 - 0.5) * 150,
    scale: 0.62,
    opacity: 0,
  };
}

export function ScrollMorphHero({
  id = "section-6",
  cards = section6Cards,
  eyebrow = "",
  introTitle = "Full-stack depth across twenty disciplines.",
  introHint = "Scroll to morph · Hover to flip · Click to inspect",
  arcTitle = "Interactive Stack Constellation",
  arcSubtitle = "Every discipline combines resilient server systems, strict TypeScript contracts, and responsive user interfaces.",
  className,
}: ScrollMorphHeroProps) {
  const n = cards.length;
  const trackRef = useRef<HTMLElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [introPhase, setIntroPhase] = useState<AnimationPhase>("scatter");
  const [liveSpring, setLiveSpring] = useState(false);
  const [selectedCard, setSelectedCard] = useState<CraftCardItem | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);

  const introPhaseRef = useRef<AnimationPhase>("scatter");
  const sizeRef = useRef({ width: 1200, height: 800 });

  // Page-driven sticky scroll progress [0..1] (never traps wheel/touch scrolling).
  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start start", "end end"],
  });

  // 0 -> 1 across the first 44% of pinned scroll forms the rainbow arch.
  const morphRaw = useTransform(scrollYProgress, [0, 0.44], [0, 1]);
  const smoothMorph = useSpring(morphRaw, { stiffness: 65, damping: 22 });

  // 44% -> 100% smoothly sweeps cards along the lower rainbow arch.
  const sweepRaw = useTransform(scrollYProgress, [0.44, 1], [0, 1]);
  const smoothSweep = useSpring(sweepRaw, { stiffness: 60, damping: 22 });

  // Horizontal mouse parallax (purely desktop pointer subtle drift).
  const mouseX = useMotionValue(0);
  const smoothMouseX = useSpring(mouseX, { stiffness: 45, damping: 20 });

  const introOpacity = useTransform(smoothMorph, [0, 0.45], [1, 0]);
  const arcOpacity = useTransform(smoothMorph, [0.72, 1], [0, 1]);
  const arcY = useTransform(smoothMorph, [0.72, 1], [22, 0]);

  const scatterPositions = useMemo(
    () => cards.map((_, i) => deterministicScatter(i)),
    [cards]
  );

  const paintPositions = useCallback(() => {
    const phase = introPhaseRef.current;
    const { width: w, height: h } = sizeRef.current;
    if (w < 10 || h < 10) return;

    const morph = smoothMorph.get();
    const sweep = smoothSweep.get();
    const parallax = smoothMouseX.get();
    const isMobile = w < 768;
    const minDim = Math.min(w, h);
    const total = Math.max(1, n);

    for (let i = 0; i < n; i++) {
      const el = cardRefs.current[i];
      if (!el) continue;

      let x = 0;
      let y = 0;
      let rotation = 0;
      let scale = 1;
      let opacity = 1;

      if (phase === "scatter") {
        const s = scatterPositions[i];
        x = isMobile ? s.x * 0.45 : s.x;
        y = isMobile ? s.y * 0.6 : s.y;
        rotation = s.rotation;
        scale = isMobile ? 0.52 : s.scale;
        opacity = s.opacity;
      } else if (phase === "line") {
        if (isMobile) {
          const cols = Math.min(total, 10);
          const col = i % cols;
          const row = Math.floor(i / cols);
          const rows = Math.max(1, Math.ceil(total / cols));
          const spacing = Math.min(34, (w - 40) / Math.max(1, cols - 1));
          const rowCards = row === rows - 1 ? total - row * cols : cols;
          const rowW = (rowCards - 1) * spacing;
          x = col * spacing - rowW / 2;
          y = 58 + (row - (rows - 1) / 2) * 58;
          rotation = 0;
          scale = Math.min(Math.max(w / 620, 0.52), 0.64);
          opacity = 1;
        } else {
          const spacing = 68;
          const totalW = (total - 1) * spacing;
          x = i * spacing - totalW / 2;
          y = 12;
          rotation = 0;
          scale = 0.94;
          opacity = 1;
        }
      } else {
        // Mobile dedicates a clear top slot to copy and centers the ring cleanly below it.
        const circleScale = isMobile
          ? Math.min(Math.max(Math.min(w / 530, h / 650), 0.56), 0.78)
          : Math.min(Math.max(minDim / 680, 1.06), 1.38);
        const cardHalfH = (CARD_HEIGHT * circleScale) / 2;

        let circleRadius: number;
        let circleOffsetY: number;

        if (isMobile) {
          const headerClearance = h < 560 ? 116 : 154;
          const bottomPad = 20;
          const availableH = Math.max(180, h - headerClearance - bottomPad);
          circleOffsetY = headerClearance + availableH / 2 - h / 2;
          const maxSafeVertR = Math.max(78, availableH / 2 - cardHalfH);
          const maxSafeHorizR = Math.max(78, (w - 28) / 2 - cardHalfH);
          circleRadius = Math.min(maxSafeVertR, maxSafeHorizR, 178);
        } else {
          circleOffsetY = 14;
          const maxSafeVertR = Math.max(125, (h - 76) / 2 - cardHalfH);
          const maxSafeHorizR = Math.max(125, (w - 32) / 2 - cardHalfH);
          circleRadius = Math.min(maxSafeVertR, maxSafeHorizR, 410);
        }

        const circleAngle = (i / total) * 360;
        const circleRad = (circleAngle * Math.PI) / 180;
        const cx = Math.cos(circleRad) * circleRadius;
        const cy = Math.sin(circleRad) * circleRadius + circleOffsetY;
        const cRot = circleAngle + 90;

        // Bottom convex rainbow arch calibrated cleanly below editorial header.
        const baseRadius = Math.min(w, h * 1.45);
        const arcRadius = isMobile
          ? Math.max(w * 0.94, 320)
          : baseRadius * 1.12;
        const arcApexY = isMobile ? Math.max(36, h * 0.05) : h * 0.13;
        const arcCenterY = arcApexY + arcRadius;

        const spreadAngle = isMobile ? 106 : 122;
        const startAngle = -90 - spreadAngle / 2;
        const step = total > 1 ? spreadAngle / (total - 1) : 0;
        const maxSweep = spreadAngle * 0.78;
        const boundedRot = -Math.min(Math.max(sweep, 0), 1) * maxSweep;

        const curAngle = startAngle + i * step + boundedRot;
        const arcRad = (curAngle * Math.PI) / 180;
        const arcScale = isMobile
          ? Math.min(Math.max(w / 345, 0.96), 1.2)
          : w < 1100
            ? 1.48
            : 1.72;

        const ax = Math.cos(arcRad) * arcRadius + parallax;
        const ay = Math.sin(arcRad) * arcRadius + arcCenterY;
        const aRot = curAngle + 90;

        x = lerp(cx, ax, morph);
        y = lerp(cy, ay, morph);
        rotation = lerp(cRot, aRot, morph);
        scale = lerp(circleScale, arcScale, morph);
        opacity = 1;
      }

      el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) rotate(${rotation.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
      el.style.opacity = String(opacity);
    }
  }, [n, scatterPositions, smoothMorph, smoothMouseX, smoothSweep]);

  // Respect prefers-reduced-motion.
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      const reduced = mq.matches;
      setReducedMotion(reduced);
      if (reduced && introPhaseRef.current !== "circle") {
        introPhaseRef.current = "circle";
        setIntroPhase("circle");
      }
    };
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  // Measure sticky stage and keep transforms crisp on resize.
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        sizeRef.current = {
          width: entry.contentRect.width,
          height: entry.contentRect.height,
        };
        paintPositions();
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [paintPositions]);

  // Trigger scatter -> line -> circle only when Section 6 scrolls into view.
  useEffect(() => {
    const target = trackRef.current;
    if (!target) return;

    let t1 = 0;
    let t2 = 0;
    let t3 = 0;

    const promoteToCircle = (immediate = false) => {
      if (introPhaseRef.current === "circle") {
        if (immediate) setLiveSpring(true);
        return;
      }
      introPhaseRef.current = "circle";
      setIntroPhase("circle");
      window.clearTimeout(t3);
      if (immediate) {
        setLiveSpring(true);
      } else {
        t3 = window.setTimeout(() => setLiveSpring(true), 680);
      }
    };

    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        io.disconnect();
        if (reducedMotion || scrollYProgress.get() > 0.04) {
          promoteToCircle(true);
          return;
        }
        t1 = window.setTimeout(() => {
          if (introPhaseRef.current === "scatter") {
            introPhaseRef.current = "line";
            setIntroPhase("line");
          }
        }, 240);
        t2 = window.setTimeout(() => {
          promoteToCircle(false);
        }, 1250);
      },
      { threshold: 0.1 }
    );
    io.observe(target);

    const unsubFast = scrollYProgress.on("change", (v) => {
      if (v > 0.04) {
        window.clearTimeout(t1);
        window.clearTimeout(t2);
        promoteToCircle(true);
      }
    });

    return () => {
      io.disconnect();
      unsubFast();
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  }, [reducedMotion, scrollYProgress]);

  // Repaint on intro phase switch and smooth scroll/mouse updates.
  useEffect(() => {
    introPhaseRef.current = introPhase;
    const raf = requestAnimationFrame(() => paintPositions());
    return () => cancelAnimationFrame(raf);
  }, [introPhase, paintPositions]);

  useEffect(() => {
    const u1 = smoothMorph.on("change", paintPositions);
    const u2 = smoothSweep.on("change", paintPositions);
    const u3 = smoothMouseX.on("change", paintPositions);
    return () => {
      u1();
      u2();
      u3();
    };
  }, [paintPositions, smoothMorph, smoothMouseX, smoothSweep]);

  // Desktop mouse horizontal parallax.
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || reducedMotion) return;
      const rect = container.getBoundingClientRect();
      const norm = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
      mouseX.set(norm * 80);
    };
    const onLeave = () => {
      mouseX.set(0);
    };
    container.addEventListener("pointermove", onMove);
    container.addEventListener("pointerleave", onLeave);
    return () => {
      container.removeEventListener("pointermove", onMove);
      container.removeEventListener("pointerleave", onLeave);
    };
  }, [mouseX, reducedMotion]);

  // Escape closes the capability drawer.
  useEffect(() => {
    if (!selectedCard) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedCard(null);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [selectedCard]);

  return (
    <section
      id={id}
      ref={trackRef}
      aria-labelledby={`${id}-heading`}
      className={
        "relative w-full border-t border-[rgb(23_20_18_/_0.13)] bg-[#f6f4f0] text-[#171412]" +
        (className ? ` ${className}` : "")
      }
      style={{ height: "235svh" }}
    >
      <div
        ref={containerRef}
        className="sticky top-0 flex h-[100svh] w-full flex-col items-center justify-center overflow-hidden bg-[#f6f4f0]"
      >
        <style>{SMH_CSS}</style>

        {/* Drafting dot-grid surface matching Sections 2–5 */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-45"
          style={{
            backgroundImage:
              "radial-gradient(rgb(23 20 18 / 0.14) 1px, transparent 1.1px)",
            backgroundSize: "24px 24px",
          }}
        />

        {/* Top drafting header pill */}
        <div
          className={`pointer-events-none absolute inset-x-0 top-0 z-20 mx-auto flex w-full max-w-[1440px] items-center px-4 pt-4 sm:px-6 md:pt-5 lg:px-10 ${
            eyebrow ? "justify-between" : "justify-end"
          }`}
        >
          {eyebrow ? (
            <span className="inline-flex items-center gap-2 font-[family-name:var(--font-ibm-plex-mono)] text-[10.5px] font-medium tracking-[0.16em] text-[#77716e] uppercase">
              <span className="size-1.5 rounded-full bg-[#ff4829]" aria-hidden="true" />
              <span>{eyebrow}</span>
            </span>
          ) : null}
          <span className="rounded-full border border-[rgb(23_20_18_/_0.14)] bg-[#fbf9f5]/90 px-3 py-1 font-[family-name:var(--font-ibm-plex-mono)] text-[10px] tracking-[0.1em] text-[#77716e] uppercase">
            {n} Disciplines
          </span>
        </div>

        {/* Intro Copy: pinned cleanly above ring on mobile, centered inside ring on desktop */}
        <motion.div
          style={{ opacity: introPhase === "circle" ? introOpacity : 0 }}
          className="pointer-events-none absolute top-[54px] z-10 flex w-full max-w-[336px] flex-col items-center px-4 text-center transition-opacity duration-500 sm:max-w-md md:top-1/2 md:max-w-lg md:-translate-y-[44%]"
        >
          <h2
            id={`${id}-heading`}
            className="font-[family-name:var(--font-figtree)] text-[21px] leading-[1.16] font-semibold tracking-[-0.03em] text-[#171412] sm:text-3xl lg:text-4xl"
          >
            {introTitle}
          </h2>
          <p className="mt-2 font-[family-name:var(--font-ibm-plex-mono)] text-[9.5px] tracking-[0.13em] text-[#ff4829] uppercase md:mt-3 md:text-[10px] md:tracking-[0.18em]">
            {introHint}
          </p>
        </motion.div>

        {/* Bottom-Arc Active Header Copy (fades in above the arch) */}
        <motion.div
          style={{
            opacity: introPhase === "circle" ? arcOpacity : 0,
            y: arcY,
          }}
          className="pointer-events-none absolute top-[54px] z-10 flex w-full max-w-sm flex-col items-center px-4 text-center sm:max-w-md md:top-[12%] md:max-w-xl"
        >
          <h3 className="font-[family-name:var(--font-figtree)] text-[22px] leading-[1.15] font-semibold tracking-[-0.03em] text-[#171412] sm:text-4xl lg:text-5xl">
            {arcTitle}
          </h3>
          <p className="mt-2 max-w-xs text-[11.5px] leading-relaxed text-[#77716e] sm:max-w-lg sm:text-sm">
            {arcSubtitle}
          </p>
        </motion.div>

        {/* 20 Morphing 3D Flip Cards */}
        <div
          className={
            "relative flex h-full w-full items-center justify-center" +
            (introPhase === "line" ? " smh-intro-ease" : "") +
            (introPhase === "circle"
              ? liveSpring
                ? " smh-live"
                : " smh-circle-ease"
              : "")
          }
          style={{ perspective: "1100px" }}
        >
          {cards.map((card, i) => {
            const Icon = CRAFT_ICON_MAP[card.iconKey];
            const isInk = card.tone === "ink";
            const isStone = card.tone === "stone";
            return (
              <button
                key={card.id}
                ref={(el) => {
                  cardRefs.current[i] = el;
                }}
                type="button"
                onClick={() => setSelectedCard(card)}
                aria-label={`${card.title} (${card.category}) — inspect discipline`}
                style={{
                  position: "absolute",
                  width: CARD_WIDTH,
                  height: CARD_HEIGHT,
                  transformStyle: "preserve-3d",
                }}
                className="smh-slot group cursor-pointer focus-visible:outline-none"
              >
                <span className="smh-inner">
                  {/* Front face */}
                  <span
                    className={
                      "smh-face smh-front " +
                      (isInk
                        ? "border-[rgb(251_249_245_/_0.18)] bg-[#171412] text-[#fbf9f5]"
                        : isStone
                          ? "border-[rgb(23_20_18_/_0.16)] bg-[#efe9df] text-[#171412]"
                          : "border-[rgb(23_20_18_/_0.16)] bg-[#fbf9f5] text-[#171412]")
                    }
                  >
                    <span className="flex w-full items-center justify-between px-2 pt-2">
                      <span
                        className={
                          "font-[family-name:var(--font-ibm-plex-mono)] text-[8px] font-medium tracking-[0.06em] " +
                          (isInk ? "text-[#ff4829]" : "text-[#77716e]")
                        }
                      >
                        {card.code}
                      </span>
                      <span
                        className="size-1.5 rounded-full bg-[#ff4829]"
                        aria-hidden="true"
                      />
                    </span>

                    <span className="flex flex-1 items-center justify-center">
                      <Icon
                        className={
                          "size-5 " +
                          (isInk ? "text-[#fbf9f5]" : "text-[#171412]")
                        }
                        aria-hidden="true"
                      />
                    </span>

                    <span className="w-full px-1.5 pb-2 text-center">
                      <span className="block truncate text-[8.5px] font-semibold tracking-tight">
                        {card.title}
                      </span>
                    </span>
                  </span>

                  {/* Back face on 3D flip */}
                  <span className="smh-face smh-back border border-[rgb(255_72_41_/_0.5)] bg-[#171412] text-[#fbf9f5]">
                    <span className="font-[family-name:var(--font-ibm-plex-mono)] text-[7.5px] tracking-[0.12em] text-[#ff4829] uppercase">
                      {card.category}
                    </span>
                    <span className="mt-1 px-1 text-center text-[9px] font-semibold leading-tight text-[#fbf9f5]">
                      {card.metric}
                    </span>
                    <span className="mt-1.5 rounded-full bg-[#ff4829]/15 px-1.5 py-0.5 font-[family-name:var(--font-ibm-plex-mono)] text-[7px] tracking-wider text-[#ff4829] uppercase">
                      Inspect
                    </span>
                  </span>
                </span>
              </button>
            );
          })}
        </div>

        {/* Bottom subtle scroll progress rail */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] bg-[rgb(23_20_18_/_0.08)]"
        >
          <motion.div
            className="h-full origin-left bg-[#ff4829]"
            style={{ scaleX: scrollYProgress }}
          />
        </div>

        {/* Selected Card Inspection Drawer */}
        {selectedCard ? (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`${selectedCard.title} discipline details`}
            className="absolute inset-x-0 bottom-5 z-30 mx-auto w-[min(92%,540px)] rounded-2xl border border-[rgb(23_20_18_/_0.22)] bg-[#fbf9f5]/95 p-5 shadow-[0_24px_48px_-20px_rgba(23,20,18,0.34)] backdrop-blur-md"
          >
            <div className="flex items-start justify-between gap-4 border-b border-[rgb(23_20_18_/_0.12)] pb-3">
              <div>
                <p className="font-[family-name:var(--font-ibm-plex-mono)] text-[10px] tracking-[0.14em] text-[#ff4829] uppercase">
                  {`${selectedCard.code} // ${selectedCard.category} · ${selectedCard.metric}`}
                </p>
                <h4 className="mt-1 font-[family-name:var(--font-figtree)] text-xl font-semibold tracking-[-0.02em] text-[#171412]">
                  {selectedCard.title}
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCard(null)}
                aria-label="Close discipline panel"
                className="inline-flex size-8 items-center justify-center rounded-full border border-[rgb(23_20_18_/_0.16)] bg-[#efe9df] text-[#171412] transition-colors hover:border-[#ff4829] hover:text-[#ff4829]"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            </div>
            <div className="mt-3 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <p className="text-xs leading-relaxed text-[#171412]/88 sm:text-sm">
                {selectedCard.detail}
              </p>
              <a
                href="#section-7"
                onClick={() => setSelectedCard(null)}
                className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#171412] px-3.5 py-1.5 text-xs font-semibold text-[#fbf9f5] transition-colors hover:bg-[#ff4829]"
              >
                Build together
                <ArrowUpRight className="size-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}

const SMH_CSS = `
.smh-slot {
  will-change: transform, opacity;
  opacity: 0;
}
.smh-intro-ease .smh-slot {
  transition: transform .68s cubic-bezier(.22, 1, .36, 1), opacity .48s ease;
}
.smh-circle-ease .smh-slot {
  transition: transform .68s cubic-bezier(.22, 1, .36, 1), opacity .35s ease;
}
.smh-live .smh-slot {
  transition: none;
}
.smh-inner {
  position: relative;
  display: block;
  width: 100%;
  height: 100%;
  transform-style: preserve-3d;
  transition: transform .55s cubic-bezier(.22, 1, .36, 1);
}
@media (hover: hover) {
  .smh-slot:hover .smh-inner {
    transform: rotateY(180deg);
  }
}
.smh-slot:focus-visible .smh-inner {
  transform: rotateY(180deg);
}
.smh-slot:focus-visible .smh-front,
.smh-slot:focus-visible .smh-back {
  outline: 2px solid #ff4829;
  outline-offset: 2px;
}
.smh-face {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: space-between;
  border-radius: 12px;
  border-width: 1px;
  backface-visibility: hidden;
  -webkit-backface-visibility: hidden;
  box-shadow: 0 12px 26px -12px rgba(23, 20, 18, .28);
}
.smh-back {
  justify-content: center;
  transform: rotateY(180deg);
  padding: 6px;
}
@media (prefers-reduced-motion: reduce) {
  .smh-slot,
  .smh-inner {
    transition: none !important;
  }
}
`;

export default ScrollMorphHero;
