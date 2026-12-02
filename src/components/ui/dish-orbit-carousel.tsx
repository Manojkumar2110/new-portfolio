"use client"

import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from "react"
import type { CSSProperties, KeyboardEvent, PointerEvent } from "react"
import { gsap } from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger)
}

/*
 * Dish Orbit Carousel: editorial radial showcase anchored to a wide orbital arc.
 * Adapted for desktop-first scaling and responsive mobile pinning in the native
 * portfolio palette (#f6f4f0 / #fbf9f5 / #efe9df / #171412 / #ff4829), with
 * clean GSAP ScrollTrigger transitions, keyboard/swipe controls, and an optional
 * architecture breakdown drawer.
 */

export type OrbitVisualKey =
  | "commerce"
  | "realtime"
  | "workflow"
  | "analytics"
  | "system"

export type OrbitCaseStudy = {
  challenge: string
  solution: string
  outcome: string
  highlights: string[]
}

export type Dish = {
  /** The thin first title line (Outfit 200), e.g. "Edge-Native". */
  title: string
  /** The heavy second title line (Outfit 800), e.g. "Commerce". */
  subtitle: string
  /** Optional square plate/preview image URL or data URI. */
  image?: string
  /** Optional logo image framed centered inside the circular orbital ring medallion. */
  logo?: string
  /** Built-in crisp circular system visual rendered when no image or logo is provided. */
  visual?: OrbitVisualKey
  alt?: string
  /** Small eyebrow label above the title. Defaults to "#n Featured build". */
  eyebrow?: string
  /** Two-line label under the bottom thumbnail. Defaults to title + subtitle. */
  label?: string
  /** Display score formatted to 1 decimal place inside the accent badge. */
  rating: number
  /** Accessible metric unit label, e.g. "out of 10". Defaults to "out of 10". */
  ratingScaleLabel?: string
  /** Primary stack or author role heading inside the detail card. */
  chef: string
  /** Secondary scope/year metadata below the heading. */
  kitchen?: string
  description: string
  likes: number
  ingredients?: string[]
  /** Badge and orbital band colour (hex or rgb). */
  accent: string
  /** Optional architecture breakdown displayed when inspecting the build. */
  details?: OrbitCaseStudy
  /** Optional external link opened from the inspection drawer. */
  href?: string
}

export type DishOrbitCarouselProps = {
  id?: string
  dishes: Dish[]
  /** Root height. A definite length prevents sticky viewport collapse. */
  height?: string
  /** Optional photo behind the display, softly washed by the background. */
  backdrop?: string
  /** Wraps past last/first on wheel scroll. Default false for multi-section pages. */
  loop?: boolean
  /** Optional custom font data URI or URL. Defaults to host `--font-outfit`. */
  fontSrc?: string | null
  sectionTag?: string
  ariaLabel?: string
  tabs?: [string, string]
  primaryActionLabel?: string
  secondaryActionLabel?: string
  reactionLabel?: string
  indexLabel?: string
  drawerLabels?: {
    section1: string
    section2: string
    section3: string
    footerCta: string
  }
  onPlay?: (dish: Dish, index: number) => void
  onOrder?: (dish: Dish, index: number) => void
  onChange?: (index: number) => void
  className?: string
}

type CSSVars = CSSProperties & Record<string, string | number>

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect

// #region carousel
export function wrapIndex(i: number, n: number): number {
  if (n <= 0) return 0
  return ((Math.round(i) % n) + n) % n
}

/** Which way to swing when jumping between items: the shorter path round. */
export function stepDirection(from: number, to: number, n: number): 1 | -1 {
  if (n <= 0) return 1
  const fwd = (((to - from) % n) + n) % n
  return fwd <= n - fwd ? 1 : -1
}

/** Scroll stretches in the section: one per item change, plus wrap-back when looping. */
export function scrollSteps(n: number, loop: boolean): number {
  return Math.max(0, loop ? n : n - 1)
}

/** Nearest scroll stretch for item `i` relative to current position. */
export function segmentFor(
  i: number,
  current: number,
  n: number,
  loop: boolean
): number {
  return loop && i === 0 && current > n / 2 ? n : i
}

/** First thumbnail shown in the strip window, keeping the active item in view. */
export function stripStart(index: number, n: number, visible: number): number {
  if (n <= visible) return 0
  return Math.max(0, Math.min(index - 1, n - visible))
}

/** Title font size so a line of `chars` glyphs fits `width` px cleanly. */
export function fitSize(
  chars: number,
  max: number,
  width: number,
  em: number
): number {
  return Math.min(max, width / (Math.max(1, chars) * em))
}

/**
 * Pastel orbital band along the centerpiece trajectory, tapered at both ends.
 * Angles in degrees (screen space: 0 = right, 90 = straight down).
 */
export function arcPath(
  a0: number,
  a1: number,
  cx: number,
  cy: number,
  r: number,
  w: number,
  steps = 48
): string {
  const outer: string[] = []
  const inner: string[] = []
  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    const a = ((a0 + (a1 - a0) * t) * Math.PI) / 180
    const h = (w / 2) * Math.pow(Math.sin(Math.PI * t), 0.45)
    const c = Math.cos(a)
    const s = Math.sin(a)
    outer.push(
      (cx + c * (r + h)).toFixed(1) + " " + (cy + s * (r + h)).toFixed(1)
    )
    inner.push(
      (cx + c * (r - h)).toFixed(1) + " " + (cy + s * (r - h)).toFixed(1)
    )
  }
  return "M" + outer.join("L") + "L" + inner.reverse().join("L") + "Z"
}

/** Rest arc spans along the orbit per slide. */
export const ARC_REST = [
  [50, 98],
  [46, 124],
  [60, 126],
  [40, 100],
  [52, 114],
]

export function arcRest(index: number): number[] {
  return ARC_REST[((index % ARC_REST.length) + ARC_REST.length) % ARC_REST.length]
}

/** Band stretch mid-swap while orbital elements cross paths. */
export const ARC_SWEEP = [38, 146]
// #endregion

// Orbit pivot sits above the canvas (.dsh-orbit transform-origin).
const ORBIT_X = 299
const ORBIT_Y = -450
const ORBIT_R = 650
const SCROLL_PER_ITEM = 0.46
const SWING = 50
const ITEM = 118
const VISIBLE = 4
const CUSTOM_FONT = "dsh-custom-face"

const CSS = `
.dsh-trk {
  --dsh-bg: #f6f4f0;
  --dsh-paper: #fbf9f5;
  --dsh-surface: #efe9df;
  --dsh-ink: #171412;
  --dsh-muted: #77716e;
  --dsh-primary: #ff4829;
  --dsh-line: rgb(23 20 18 / 0.13);
  --dsh-line-strong: rgb(23 20 18 / 0.28);
  position: relative;
  width: 100%;
  border-top: 1px solid var(--dsh-line);
  background: var(--dsh-bg);
}
.dsh-root {
  position: sticky;
  top: 0;
  overflow: hidden;
  width: 100%;
  background: var(--dsh-bg);
  color: var(--dsh-ink);
  font-family: var(--font-outfit), var(--font-figtree), ui-sans-serif, system-ui, sans-serif;
  container-type: inline-size;
  -webkit-tap-highlight-color: transparent;
}
.dsh-root.has-custom-font {
  font-family: ${CUSTOM_FONT}, var(--font-outfit), var(--font-figtree), ui-sans-serif, system-ui, sans-serif;
}
.dsh-root::before {
  content: "";
  position: absolute;
  inset: 0;
  background-image: radial-gradient(rgb(23 20 18 / 0.11) 1px, transparent 1px);
  background-size: 24px 24px;
  opacity: 0.45;
  pointer-events: none;
}
.dsh-root * { box-sizing: border-box; }
.dsh-bd {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  max-width: none;
  object-fit: cover;
  pointer-events: none;
}
.dsh-wash {
  position: absolute;
  inset: 0;
  background: color-mix(in oklab, var(--dsh-bg) 42%, transparent);
  pointer-events: none;
}
.dsh-dim {
  position: absolute;
  inset: 0;
  background: var(--dsh-bg);
  mix-blend-mode: multiply;
  opacity: 0.65;
  pointer-events: none;
}
.dsh-root:focus-visible {
  outline: 2px solid var(--dsh-primary);
  outline-offset: -4px;
}
.dsh-canvas {
  position: absolute;
  left: 50%;
  top: 50%;
  width: 960px;
  height: 520px;
  transform: translate(-50%, -50%) scale(var(--dsh-s, 1));
  transform-origin: 50% 50%;
}
.dsh-arc {
  position: absolute;
  left: 0;
  top: 0;
  width: 960px;
  height: 520px;
  overflow: visible;
  pointer-events: none;
}
.dsh-btn {
  appearance: none;
  border: 0;
  background: none;
  color: inherit;
  font: inherit;
  padding: 0;
  margin: 0;
  cursor: pointer;
}
.dsh-btn:focus-visible {
  outline: 2px solid var(--dsh-primary);
  outline-offset: 3px;
  border-radius: 10px;
}
.dsh-ico {
  width: 20px;
  height: 20px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.75;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.dsh-eyebrow-top {
  position: absolute;
  left: 76px;
  top: 58px;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-family: var(--font-ibm-plex-mono), ui-monospace, monospace;
  font-size: 10.5px;
  font-weight: 500;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--dsh-muted);
}
.dsh-eyebrow-dot {
  width: 6px;
  height: 6px;
  border-radius: 99px;
  background: var(--dsh-primary);
}
.dsh-top {
  position: absolute;
  left: 722px;
  width: 223px;
  top: 50px;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
  z-index: 6;
}
.dsh-count-pill {
  font-family: var(--font-ibm-plex-mono), ui-monospace, monospace;
  font-size: 11px;
  letter-spacing: 0.08em;
  color: var(--dsh-ink);
  background: color-mix(in oklab, var(--dsh-paper) 84%, transparent);
  border: 1px solid var(--dsh-line);
  padding: 6px 10px;
  border-radius: 99px;
}
.dsh-top .dsh-btn {
  width: 34px;
  height: 34px;
  display: grid;
  place-items: center;
  border-radius: 10px;
  border: 1px solid var(--dsh-line);
  background: color-mix(in oklab, var(--dsh-paper) 84%, transparent);
  transition: border-color .2s, color .2s, background .2s;
}
.dsh-top .dsh-btn:hover,
.dsh-top .dsh-btn[aria-expanded="true"] {
  border-color: var(--dsh-primary);
  color: var(--dsh-primary);
  background: var(--dsh-paper);
}
.dsh-rail {
  position: absolute;
  left: 56px;
  top: 172px;
  width: 2px;
  height: 108px;
  border-radius: 99px;
  background: rgb(23 20 18 / 0.12);
  overflow: hidden;
  pointer-events: none;
  z-index: 4;
}
.dsh-rail-fill {
  display: block;
  width: 100%;
  height: 100%;
  background: var(--dsh-primary);
  transform-origin: top center;
  transform: scaleY(var(--dsh-prog, 0));
  transition: transform .08s linear;
}
.dsh-pager {
  position: absolute;
  left: 76px;
  top: 172px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 7px;
  z-index: 4;
}
.dsh-dot {
  width: 16px;
  height: 10px;
  display: grid;
  place-items: center;
  transition: height .45s cubic-bezier(.3, .7, .2, 1);
}
.dsh-dot i {
  display: block;
  width: 3px;
  height: 3px;
  border-radius: 3px;
  background: var(--dsh-ink);
  opacity: 0.4;
  transition: height .45s cubic-bezier(.3, .7, .2, 1), opacity .3s, background .3s;
}
.dsh-dot[aria-current] { height: 26px; }
.dsh-dot[aria-current] i {
  height: 22px;
  opacity: 1;
  background: var(--dsh-primary);
}
.dsh-plates {
  position: absolute;
  left: 130px;
  top: 82px;
  width: 245px;
  height: 245px;
  touch-action: pan-y;
  transform: translate3d(0, calc(var(--dsh-tilt, 0) * -8px), 0) rotate(calc(var(--dsh-tilt, 0) * -4.5deg));
  transition: transform .18s cubic-bezier(.22, 1, .36, 1);
  will-change: transform;
}
.dsh-orbit {
  position: absolute;
  inset: 0;
  transform-origin: 69% -217%;
  visibility: hidden;
  will-change: transform;
}
.dsh-orbit > .dsh-plate-media {
  display: block;
  width: 245px;
  height: 245px;
  max-width: none;
  object-fit: contain;
  user-select: none;
  -webkit-user-drag: none;
  filter: drop-shadow(0 18px 24px rgb(23 20 18 / 0.18)) drop-shadow(0 4px 6px rgb(23 20 18 / 0.1));
}
.dsh-head {
  position: absolute;
  left: 388px;
  top: 96px;
  width: 330px;
  height: 150px;
  transform: translate3d(0, calc(var(--dsh-tilt, 0) * -4px), 0);
  transition: transform .2s cubic-bezier(.22, 1, .36, 1);
}
.dsh-hd {
  position: absolute;
  inset: 0;
  visibility: hidden;
}
.dsh-eye {
  font-family: var(--font-ibm-plex-mono), ui-monospace, monospace;
  font-size: 11px;
  font-weight: 500;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--dsh-primary);
  margin: 0 0 6px 2px;
}
.dsh-t1,
.dsh-t2 {
  display: block;
  white-space: nowrap;
  line-height: 1;
  text-transform: uppercase;
  margin: 0;
}
.dsh-t1 {
  font-weight: 200;
  letter-spacing: -0.02em;
  margin-top: 4px;
  color: var(--dsh-ink);
}
.dsh-t2 {
  font-weight: 800;
  letter-spacing: -0.025em;
  margin-top: 5px;
  color: var(--dsh-ink);
}
.dsh-acts {
  position: absolute;
  left: 394px;
  top: 280px;
  display: flex;
  gap: 28px;
  font-size: 12.5px;
  font-weight: 600;
}
.dsh-acts .dsh-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 12px 6px 8px;
  border-radius: 99px;
  border: 1px solid transparent;
  transition: background .2s, border-color .2s, color .2s;
}
.dsh-acts .dsh-btn:hover {
  background: var(--dsh-paper);
  border-color: var(--dsh-line);
}
.dsh-acts .dsh-btn.is-primary {
  background: var(--dsh-ink);
  color: var(--dsh-paper);
  padding: 7px 14px;
}
.dsh-acts .dsh-btn.is-primary:hover {
  background: var(--dsh-primary);
  border-color: var(--dsh-primary);
  color: var(--dsh-paper);
}
.dsh-acts .dsh-btn.is-active {
  color: var(--dsh-primary);
  border-color: rgb(255 72 41 / 0.35);
  background: color-mix(in oklab, var(--dsh-paper) 88%, transparent);
}
.dsh-acts .dsh-ico { width: 13px; height: 13px; }
.dsh-acts .dsh-fill { fill: currentColor; stroke: none; }
.dsh-card {
  position: absolute;
  left: 722px;
  top: 132px;
  width: 223px;
  padding: 18px 20px 20px;
  border-radius: 20px;
  border: 1px solid var(--dsh-line);
  background: color-mix(in oklab, var(--dsh-paper) 84%, transparent);
  -webkit-backdrop-filter: blur(14px);
  backdrop-filter: blur(14px);
  box-shadow: 0 1px 0 rgb(255 255 255 / 0.7) inset, 0 20px 40px -24px rgb(23 20 18 / 0.24);
}
.dsh-tabs {
  display: flex;
  justify-content: space-between;
  padding: 0 6px 0 14px;
  font-size: 12px;
  margin-bottom: 18px;
}
.dsh-tab {
  color: var(--dsh-muted);
  font-weight: 500;
  padding: 3px 0;
  border-bottom: 1.5px solid transparent;
  transition: color .2s, border-color .2s;
}
.dsh-tab[aria-selected="true"] {
  color: var(--dsh-ink);
  font-weight: 600;
  border-bottom-color: var(--dsh-primary);
}
.dsh-bodies { display: grid; }
.dsh-body { grid-area: 1 / 1; visibility: hidden; }
.dsh-rate {
  display: flex;
  align-items: center;
  margin: 0 0 14px;
}
.dsh-badge {
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 5px;
  min-width: 68px;
  padding: 9px 14px;
  border-radius: 12px;
  border: 1px solid rgb(23 20 18 / 0.12);
}
.dsh-badge svg {
  width: 12px;
  height: 12px;
  fill: var(--dsh-ink);
  opacity: 0.78;
  flex-shrink: 0;
}
.dsh-num {
  font-size: 26px;
  font-weight: 800;
  letter-spacing: -0.04em;
  line-height: 1;
  font-variant-numeric: tabular-nums;
  color: var(--dsh-ink);
}
.dsh-chef {
  font-size: 17px;
  font-weight: 600;
  letter-spacing: -0.015em;
  line-height: 1.2;
  margin: 0;
  color: var(--dsh-ink);
}
.dsh-kit {
  font-family: var(--font-ibm-plex-mono), ui-monospace, monospace;
  font-size: 10px;
  color: var(--dsh-muted);
  margin: 4px 0 12px;
}
.dsh-desc {
  font-size: 12px;
  line-height: 1.42;
  margin: 0;
  min-height: 54px;
  color: color-mix(in oklab, var(--dsh-ink) 86%, transparent);
}
.dsh-ing {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
  margin: 0;
  padding: 0;
  list-style: none;
  min-height: 54px;
  align-content: flex-start;
}
.dsh-ing li {
  font-family: var(--font-ibm-plex-mono), ui-monospace, monospace;
  font-size: 10px;
  padding: 4px 8px;
  border-radius: 99px;
  background: var(--dsh-surface);
  color: var(--dsh-ink);
  border: 1px solid var(--dsh-line);
}
.dsh-react {
  display: flex;
  gap: 10px;
  margin-top: 16px;
}
.dsh-like {
  display: flex;
  align-items: center;
  gap: 7px;
  height: 34px;
  padding: 0 13px 0 10px;
  border-radius: 99px;
  font-size: 10.5px;
  font-weight: 500;
  border: 1px solid var(--dsh-line);
  background: var(--dsh-surface);
  color: var(--dsh-ink);
  transition: background .2s, border-color .2s, color .2s;
}
.dsh-like[aria-pressed="true"] {
  background: rgb(255 72 41 / 0.12);
  border-color: rgb(255 72 41 / 0.45);
  color: var(--dsh-primary);
}
.dsh-meh {
  width: 34px;
  height: 34px;
  display: grid;
  place-items: center;
  border-radius: 99px;
  border: 1px solid var(--dsh-line);
  background: var(--dsh-surface);
  color: var(--dsh-ink);
  transition: background .2s, border-color .2s;
}
.dsh-meh[aria-pressed="true"] {
  background: var(--dsh-ink);
  border-color: var(--dsh-ink);
  color: var(--dsh-paper);
}
.dsh-react .dsh-ico { width: 15px; height: 15px; }
.dsh-react [aria-pressed="true"] .dsh-ico { fill: currentColor; }
.dsh-strip {
  position: absolute;
  left: 130px;
  top: 362px;
  width: 550px;
  height: 122px;
  display: flex;
  align-items: center;
}
.dsh-arrow {
  width: 36px;
  height: 36px;
  display: grid;
  place-items: center;
  flex: none;
  border-radius: 99px;
  transition: color .2s, background .2s;
}
.dsh-arrow:hover {
  color: var(--dsh-primary);
  background: color-mix(in oklab, var(--dsh-paper) 75%, transparent);
}
.dsh-arrow svg { width: 12px; height: 16px; fill: currentColor; }
.dsh-win {
  position: relative;
  width: ${ITEM * VISIBLE}px;
  height: 122px;
  overflow: hidden;
  flex: none;
  margin: 0 2px;
  -webkit-mask-image: linear-gradient(90deg, #000 88%, transparent);
  mask-image: linear-gradient(90deg, #000 88%, transparent);
}
.dsh-track {
  position: absolute;
  left: 0;
  top: 0;
  display: flex;
  transition: transform .6s cubic-bezier(.65, 0, .35, 1);
}
.dsh-th {
  width: ${ITEM}px;
  height: 122px;
  display: flex;
  justify-content: center;
  padding-top: 3px;
}
.dsh-th .dsh-btn {
  width: 84px;
  height: 116px;
  border-radius: 14px;
  border: 1px solid transparent;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 7px;
  padding: 9px 4px 4px;
  transition: background .35s, border-color .35s, box-shadow .35s;
}
.dsh-th .dsh-btn[aria-current] {
  background: color-mix(in oklab, var(--dsh-paper) 88%, transparent);
  border-color: var(--dsh-line);
  box-shadow: 0 10px 24px -16px rgb(23 20 18 / 0.25);
}
.dsh-th .dsh-thumb-media {
  width: 56px;
  height: 56px;
  max-width: none;
  object-fit: contain;
  flex: none;
  filter: drop-shadow(0 4px 6px rgb(23 20 18 / 0.16));
  transition: transform .4s;
}
.dsh-th .dsh-btn[aria-current] .dsh-thumb-media { transform: scale(1.06); }
.dsh-th span {
  font-size: 10px;
  line-height: 1.2;
  text-align: center;
  font-weight: 500;
  color: color-mix(in oklab, var(--dsh-ink) 80%, transparent);
  max-width: 76px;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.dsh-popover {
  position: absolute;
  top: 92px;
  right: 16px;
  width: min(300px, calc(100% - 32px));
  z-index: 20;
  border-radius: 16px;
  border: 1px solid var(--dsh-line-strong);
  background: color-mix(in oklab, var(--dsh-paper) 94%, transparent);
  -webkit-backdrop-filter: blur(16px);
  backdrop-filter: blur(16px);
  box-shadow: 0 24px 48px -20px rgb(23 20 18 / 0.28);
  padding: 12px;
}
.dsh-pop-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 2px 6px 8px;
  margin-bottom: 6px;
  border-bottom: 1px solid var(--dsh-line);
  font-family: var(--font-ibm-plex-mono), ui-monospace, monospace;
  font-size: 10px;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--dsh-muted);
}
.dsh-pop-list {
  display: grid;
  gap: 4px;
}
.dsh-pop-item {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 10px;
  border-radius: 10px;
  text-align: left;
  transition: background .2s;
}
.dsh-pop-item:hover,
.dsh-pop-item[aria-current="true"] {
  background: var(--dsh-surface);
}
.dsh-pop-swatch {
  width: 10px;
  height: 10px;
  border-radius: 99px;
  flex: none;
  border: 1px solid rgb(23 20 18 / 0.18);
}
.dsh-pop-title {
  flex: 1;
  min-width: 0;
  font-size: 12.5px;
  font-weight: 600;
  color: var(--dsh-ink);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.dsh-pop-idx {
  font-family: var(--font-ibm-plex-mono), ui-monospace, monospace;
  font-size: 10px;
  color: var(--dsh-muted);
}
.dsh-drawer-backdrop {
  position: absolute;
  inset: 0;
  z-index: 30;
  background: rgb(23 20 18 / 0.36);
  -webkit-backdrop-filter: blur(6px);
  backdrop-filter: blur(6px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
}
.dsh-drawer {
  width: min(560px, 100%);
  max-height: calc(100% - 24px);
  overflow-y: auto;
  border-radius: 20px;
  border: 1px solid var(--dsh-line-strong);
  background: var(--dsh-paper);
  color: var(--dsh-ink);
  padding: 22px 24px;
  box-shadow: 0 32px 64px -24px rgb(23 20 18 / 0.4);
}
.dsh-drawer-top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  padding-bottom: 14px;
  border-bottom: 1px solid var(--dsh-line);
}
.dsh-drawer-eye {
  font-family: var(--font-ibm-plex-mono), ui-monospace, monospace;
  font-size: 10.5px;
  text-transform: uppercase;
  letter-spacing: 0.12em;
  color: var(--dsh-primary);
  margin: 0 0 4px;
}
.dsh-drawer-title {
  margin: 0;
  font-size: 24px;
  font-weight: 800;
  letter-spacing: -0.02em;
  line-height: 1.1;
}
.dsh-drawer-close {
  width: 32px;
  height: 32px;
  flex: none;
  border-radius: 99px;
  border: 1px solid var(--dsh-line);
  display: grid;
  place-items: center;
  font-size: 16px;
  color: var(--dsh-ink);
  background: var(--dsh-surface);
}
.dsh-drawer-close:hover {
  border-color: var(--dsh-primary);
  color: var(--dsh-primary);
}
.dsh-drawer-grid {
  display: grid;
  gap: 12px;
  margin-top: 16px;
}
.dsh-drawer-block {
  padding: 12px 14px;
  border-radius: 12px;
  background: var(--dsh-bg);
  border: 1px solid var(--dsh-line);
}
.dsh-drawer-label {
  font-family: var(--font-ibm-plex-mono), ui-monospace, monospace;
  font-size: 10px;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--dsh-muted);
  margin: 0 0 4px;
}
.dsh-drawer-text {
  margin: 0;
  font-size: 13px;
  line-height: 1.48;
  color: var(--dsh-ink);
}
.dsh-drawer-list {
  margin: 6px 0 0;
  padding-left: 16px;
  font-size: 12.5px;
  line-height: 1.5;
  color: color-mix(in oklab, var(--dsh-ink) 88%, transparent);
}
.dsh-drawer-foot {
  margin-top: 16px;
  padding-top: 12px;
  border-top: 1px solid var(--dsh-line);
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}
.dsh-drawer-link {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 14px;
  border-radius: 99px;
  background: var(--dsh-ink);
  color: var(--dsh-paper);
  font-size: 12px;
  font-weight: 600;
  text-decoration: none;
  transition: background .2s;
}
.dsh-drawer-link:hover {
  background: var(--dsh-primary);
}
.dsh-sr {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
}
@container (max-width: 767px) {
  .dsh-canvas {
    position: relative;
    left: auto;
    top: auto;
    width: 100%;
    height: auto;
    transform: none;
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 10px 14px 14px;
  }
  .dsh-arc {
    width: 195%;
    height: auto;
    left: -58%;
    top: -36px;
  }
  .dsh-eyebrow-top {
    left: 14px;
    top: 20px;
    font-size: 9.5px;
  }
  .dsh-top {
    position: relative;
    left: auto;
    width: auto;
    top: auto;
    align-self: flex-end;
    margin-bottom: 4px;
  }
  .dsh-rail {
    left: 10px;
    top: 76px;
    height: 84px;
  }
  .dsh-pager { left: 18px; top: 76px; }
  .dsh-plates {
    position: relative;
    left: auto;
    top: auto;
    width: min(39vw, 18.5svh);
    height: min(39vw, 18.5svh);
    margin-top: 2px;
  }
  .dsh-orbit > .dsh-plate-media { width: 100%; height: 100%; }
  .dsh-head {
    position: relative;
    left: auto;
    top: auto;
    width: 100%;
    height: auto;
    display: grid;
    margin-top: 8px;
    margin-bottom: 10px;
  }
  .dsh-hd {
    position: relative;
    inset: auto;
    grid-area: 1 / 1;
    min-width: 0;
    text-align: center;
    transform: none;
  }
  .dsh-eye {
    font-size: 9.5px;
    line-height: 1.3;
    letter-spacing: 0.08em;
    margin: 0 0 4px;
  }
  .dsh-t1 {
    font-size: clamp(20px, 7cqw, 34px) !important;
    line-height: 1.02;
    margin-top: 2px;
  }
  .dsh-t2 {
    font-size: clamp(24px, 8.2cqw, 40px) !important;
    line-height: 1.02;
    margin-top: 2px;
  }
  .dsh-acts {
    position: relative;
    left: auto;
    top: auto;
    flex-wrap: wrap;
    justify-content: center;
    gap: 10px;
    margin-top: 2px;
  }
  .dsh-card {
    position: relative;
    left: auto;
    top: auto;
    width: 100%;
    max-width: 400px;
    padding: 12px 14px 12px;
    margin-top: 10px;
  }
  .dsh-tabs { margin-bottom: 8px; }
  .dsh-rate { margin-bottom: 8px; }
  .dsh-badge { min-width: 58px; padding: 6px 10px; gap: 3px; }
  .dsh-num { font-size: 20px; }
  .dsh-chef { font-size: 15px; }
  .dsh-kit { margin: 3px 0 8px; }
  .dsh-desc { font-size: 11.5px; line-height: 1.38; min-height: 38px; }
  .dsh-ing { min-height: 38px; }
  .dsh-react { margin-top: 10px; }
  .dsh-popover { top: 56px; right: 14px; }
  .dsh-drawer { padding: 16px; border-radius: 16px; }
  .dsh-drawer-title { font-size: 20px; }
  .dsh-strip { display: none; }
}
@media (prefers-reduced-motion: reduce) {
  .dsh-plates,
  .dsh-head,
  .dsh-rail-fill,
  .dsh-track,
  .dsh-dot,
  .dsh-dot i,
  .dsh-th .dsh-btn,
  .dsh-th .dsh-thumb-media,
  .dsh-like {
    transition: none;
  }
  .dsh-plates,
  .dsh-head {
    transform: none;
  }
}
`

const HIDE_1 = "inset(0% 0% 0% 100%)"
const HIDE_2 = "inset(0% 100% 0% 0%)"
const SHOW = "inset(0% 0% 0% 0%)"

const Icon = {
  grid: (
    <svg className="dsh-ico" viewBox="0 0 24 24" aria-hidden="true">
      <rect x="4" y="4" width="6.5" height="6.5" rx="1.5" />
      <rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5" />
      <rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5" />
      <rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5" />
    </svg>
  ),
  nextCircle: (
    <svg className="dsh-ico" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M5 12h14m-6-6 6 6-6 6" />
    </svg>
  ),
  play: (
    <svg className="dsh-ico dsh-fill" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M6 3.5v17l14-8.5z" />
    </svg>
  ),
  layers: (
    <svg className="dsh-ico" viewBox="0 0 24 24" aria-hidden="true">
      <path d="m12 3 9 5-9 5-9-5 9-5Z" />
      <path d="m3 12 9 5 9-5" />
      <path d="m3 16.5 9 5 9-5" />
    </svg>
  ),
  up: (
    <svg className="dsh-ico" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M7 10v10H3.5V10zM7 10l4-7c1.6 0 2.6 1.2 2.2 2.8L12.6 9H19a2 2 0 0 1 2 2.3l-1.3 7A2 2 0 0 1 17.7 20H7" />
    </svg>
  ),
  down: (
    <svg className="dsh-ico" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M17 14V4h3.5v10zM17 14l-4 7c-1.6 0-2.6-1.2-2.2-2.8l.6-3.2H5a2 2 0 0 1-2-2.3l1.3-7A2 2 0 0 1 6.3 4H17" />
    </svg>
  ),
}

function OrbitPlateVisual({
  variant = "commerce",
  logoSrc,
  accent,
  className,
}: {
  variant?: OrbitVisualKey
  logoSrc?: string
  accent: string
  className: string
}) {
  const uid = useId().replace(/:/g, "")
  const clipId = `dsh-logo-clip-${uid}`

  return (
    <svg
      viewBox="0 0 260 260"
      className={className}
      aria-hidden="true"
    >
      {logoSrc ? (
        <defs>
          <clipPath id={clipId}>
            <circle cx="130" cy="130" r="78" />
          </clipPath>
        </defs>
      ) : null}

      {/* Precision dark outer plate ring */}
      <circle cx="130" cy="130" r="118" fill="#171412" />
      <circle
        cx="130"
        cy="130"
        r="112"
        fill="none"
        stroke="rgb(251 249 245 / 0.16)"
        strokeWidth="1"
        strokeDasharray="3 6"
      />
      <circle cx="130" cy="130" r="98" fill={logoSrc ? "#efe9df" : "#fbf9f5"} />
      <circle
        cx="130"
        cy="130"
        r="85"
        fill={logoSrc ? "#fbf9f5" : "#efe9df"}
        stroke="rgb(23 20 18 / 0.12)"
        strokeWidth="1.2"
      />
      {/* Colored accent orbital arc */}
      <circle
        cx="130"
        cy="130"
        r="92"
        fill="none"
        stroke={accent}
        strokeWidth="5"
        strokeDasharray="135 450"
        strokeLinecap="round"
        transform="rotate(-50 130 130)"
      />

      {logoSrc ? (
        <image
          href={logoSrc}
          x="58"
          y="58"
          width="144"
          height="144"
          preserveAspectRatio="xMidYMid meet"
          clipPath={`url(#${clipId})`}
        />
      ) : null}

      {!logoSrc && variant === "commerce" && (
        <g>
          <rect
            x="76"
            y="84"
            width="108"
            height="66"
            rx="10"
            fill="#171412"
          />
          <rect x="86" y="96" width="38" height="7" rx="3.5" fill={accent} />
          <rect
            x="86"
            y="110"
            width="72"
            height="5"
            rx="2.5"
            fill="rgb(251 249 245 / 0.3)"
          />
          <rect
            x="86"
            y="121"
            width="54"
            height="5"
            rx="2.5"
            fill="rgb(251 249 245 / 0.2)"
          />
          <circle cx="164" cy="100" r="7" fill="#ff4829" />
          <path
            d="M84 170h92M94 182h72"
            stroke="#171412"
            strokeWidth="2.5"
            strokeLinecap="round"
            opacity="0.7"
          />
          <circle cx="130" cy="182" r="5" fill="#ff4829" />
        </g>
      )}

      {!logoSrc && variant === "realtime" && (
        <g>
          <circle
            cx="130"
            cy="130"
            r="52"
            fill="none"
            stroke="#171412"
            strokeWidth="1.4"
            strokeDasharray="4 4"
            opacity="0.4"
          />
          <path
            d="M90 106 130 130 172 104M94 162 130 130 168 158"
            stroke="#171412"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <circle cx="90" cy="106" r="11" fill="#fbf9f5" stroke="#171412" strokeWidth="2.4" />
          <circle cx="172" cy="104" r="11" fill={accent} stroke="#171412" strokeWidth="2.4" />
          <circle cx="94" cy="162" r="11" fill={accent} stroke="#171412" strokeWidth="2.4" />
          <circle cx="168" cy="158" r="11" fill="#fbf9f5" stroke="#171412" strokeWidth="2.4" />
          <circle cx="130" cy="130" r="18" fill="#171412" />
          <circle cx="130" cy="130" r="7" fill="#ff4829" />
        </g>
      )}

      {!logoSrc && variant === "workflow" && (
        <g>
          <path
            d="M84 108h92v44H84z"
            fill="none"
            stroke="#171412"
            strokeWidth="2"
            strokeDasharray="4 4"
            opacity="0.35"
          />
          <rect x="74" y="96" width="34" height="26" rx="6" fill="#171412" />
          <rect x="113" y="117" width="34" height="26" rx="6" fill="#ff4829" />
          <rect x="152" y="138" width="34" height="26" rx="6" fill={accent} stroke="#171412" strokeWidth="2" />
          <circle cx="91" cy="109" r="3.5" fill="#fbf9f5" />
          <circle cx="130" cy="130" r="3.5" fill="#fbf9f5" />
          <circle cx="169" cy="151" r="3.5" fill="#171412" />
        </g>
      )}

      {!logoSrc && variant === "analytics" && (
        <g>
          <line x1="78" y1="164" x2="182" y2="164" stroke="#171412" strokeWidth="2" />
          <rect x="86" y="134" width="16" height="30" rx="4" fill="#171412" opacity="0.35" />
          <rect x="109" y="116" width="16" height="48" rx="4" fill="#171412" opacity="0.65" />
          <rect x="132" y="94" width="16" height="70" rx="4" fill="#ff4829" />
          <rect x="155" y="108" width="16" height="56" rx="4" fill={accent} stroke="#171412" strokeWidth="1.6" />
          <path
            d="M88 122 117 104 140 82 163 96"
            fill="none"
            stroke="#171412"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="140" cy="82" r="4.5" fill="#ff4829" stroke="#fbf9f5" strokeWidth="1.5" />
        </g>
      )}

      {!logoSrc && variant === "system" && (
        <g>
          <rect x="82" y="88" width="44" height="44" rx="10" fill="#171412" />
          <rect x="134" y="88" width="44" height="44" rx="10" fill={accent} stroke="#171412" strokeWidth="2" />
          <rect x="82" y="140" width="96" height="32" rx="9" fill="#fbf9f5" stroke="#171412" strokeWidth="2" />
          <circle cx="104" cy="110" r="8" fill="#ff4829" />
          <path d="M148 110h16m-8-8v16" stroke="#171412" strokeWidth="2.5" strokeLinecap="round" />
          <rect x="96" y="153" width="68" height="6" rx="3" fill="#171412" opacity="0.75" />
        </g>
      )}
    </svg>
  )
}

function PlateMedia({
  item,
  imgClass,
}: {
  item: Dish
  imgClass: string
}) {
  if (item.logo) {
    return (
      <OrbitPlateVisual
        logoSrc={item.logo}
        variant={item.visual ?? "commerce"}
        accent={item.accent}
        className={imgClass}
      />
    )
  }
  if (item.image) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        className={imgClass}
        src={item.image}
        alt={item.alt ?? `${item.title} ${item.subtitle}`}
        width={245}
        height={245}
        draggable={false}
      />
    )
  }
  return (
    <OrbitPlateVisual
      variant={item.visual ?? "commerce"}
      accent={item.accent}
      className={imgClass}
    />
  )
}

export function DishOrbitCarousel({
  id,
  dishes,
  height = "100svh",
  backdrop,
  loop = false,
  fontSrc = null,
  sectionTag = "03 // Selected Builds",
  ariaLabel = "Featured portfolio projects",
  tabs = ["Overview", "Stack"],
  primaryActionLabel = "Architecture",
  secondaryActionLabel = "View stack",
  reactionLabel = "endorsements",
  indexLabel = "Jump to item",
  drawerLabels = {
    section1: "Challenge",
    section2: "Architecture Solution",
    section3: "Outcome & Highlights",
    footerCta: "Discuss similar build →",
  },
  onPlay,
  onOrder,
  onChange,
  className,
}: DishOrbitCarouselProps) {
  const n = dishes.length
  const [index, setIndex] = useState(0)
  const [tab, setTab] = useState<"overview" | "ingredients">("overview")
  const [liked, setLiked] = useState<Record<number, boolean>>({})
  const [disliked, setDisliked] = useState<Record<number, boolean>>({})
  const [indexOpen, setIndexOpen] = useState(false)
  const [inspectOpen, setInspectOpen] = useState(false)

  const trackRef = useRef<HTMLElement | null>(null)
  const rootRef = useRef<HTMLDivElement | null>(null)
  const stRef = useRef<ScrollTrigger | null>(null)
  const segRef = useRef(0)
  const indexRef = useRef(0)
  const onChangeRef = useRef(onChange)

  const orbits = useRef<(HTMLDivElement | null)[]>([])
  const heads = useRef<(HTMLDivElement | null)[]>([])
  const bodies = useRef<(HTMLDivElement | null)[]>([])
  const arcRef = useRef<SVGPathElement | null>(null)
  const arc = useRef({ a0: 0, a1: 0 })
  const shown = useRef(-1)
  const dirRef = useRef<1 | -1>(1)
  const tlRef = useRef<gsap.core.Timeline | null>(null)
  const reducedRef = useRef(false)
  const swipe = useRef<{ x: number; y: number } | null>(null)

  useEffect(() => {
    onChangeRef.current = onChange
  }, [onChange])

  // Fit the 960 x 520 design canvas cleanly inside the sticky viewport.
  useIsomorphicLayoutEffect(() => {
    const el = rootRef.current
    if (!el) return
    const fit = () => {
      const w = el.clientWidth
      const h = el.clientHeight
      el.style.setProperty("--dsh-s", String(Math.min(w / 980, h / 540, 1.38)))
    }
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)")
    const sync = () => {
      reducedRef.current = mq.matches
    }
    sync()
    mq.addEventListener("change", sync)
    return () => mq.removeEventListener("change", sync)
  }, [])

  // Orbital plate + two-weight header wipe + glass card cross-fade + pastel band morph.
  useIsomorphicLayoutEffect(() => {
    const from = shown.current
    const to = index
    const parts = (i: number) => {
      const head = heads.current[i]
      return {
        orbit: orbits.current[i],
        head,
        eye: head ? head.querySelector(".dsh-eye") : null,
        t1: head ? head.querySelector(".dsh-t1") : null,
        t2: head ? head.querySelector(".dsh-t2") : null,
        body: bodies.current[i],
      }
    }
    const drawArc = () =>
      arcRef.current?.setAttribute(
        "d",
        arcPath(arc.current.a0, arc.current.a1, ORBIT_X, ORBIT_Y, ORBIT_R, 118)
      )
    const rest = arcRest(to)
    const tint = dishes[to] ? dishes[to].accent : "transparent"

    if (tlRef.current) {
      tlRef.current.kill()
      tlRef.current = null
    }

    const b = parts(to)

    if (from === -1 || from === to || reducedRef.current) {
      for (let i = 0; i < n; i++) {
        if (i !== to) {
          const p = parts(i)
          gsap.killTweensOf([p.orbit, p.head, p.body, p.eye, p.t1, p.t2])
          gsap.set([p.orbit, p.head, p.body], { autoAlpha: 0, rotation: 0, y: 0 })
        }
      }
      gsap.killTweensOf([b.orbit, b.head, b.body, b.eye, b.t1, b.t2])
      if (b.body) gsap.set(b.body.children, { clearProps: "opacity,visibility,transform" })
      gsap.set([b.orbit, b.head, b.body, b.eye], {
        autoAlpha: 1,
        rotation: 0,
        y: 0,
      })
      gsap.set(b.t1, { clipPath: SHOW })
      gsap.set(b.t2, { clipPath: SHOW })
      arc.current.a0 = rest[0]
      arc.current.a1 = rest[1]
      drawArc()
      if (arcRef.current) gsap.set(arcRef.current, { fill: tint })
      shown.current = to
      return
    }

    // Hide any lingering off-slides immediately without snapping the interrupted incoming plate.
    for (let i = 0; i < n; i++) {
      if (i !== from && i !== to) {
        const p = parts(i)
        gsap.killTweensOf([p.orbit, p.head, p.body, p.eye, p.t1, p.t2])
        gsap.set([p.orbit, p.head, p.body], { autoAlpha: 0, rotation: 0, y: 0 })
      }
    }

    const a = parts(from)
    gsap.killTweensOf([a.orbit, a.head, a.body, a.eye, a.t1, a.t2, b.orbit, b.head, b.body, b.eye, b.t1, b.t2])
    if (arcRef.current) gsap.killTweensOf(arcRef.current)

    const d = dirRef.current
    const tl = gsap.timeline({
      onComplete: () => {
        tlRef.current = null
      },
    })
    tlRef.current = tl

    // Swing outgoing plate out smoothly from its live rotation & bring incoming plate along orbit.
    tl.to(
      a.orbit,
      { rotation: SWING * d, duration: 0.46, ease: "power2.in" },
      0
    )
      .set(a.orbit, { autoAlpha: 0, rotation: 0 }, 0.46)
      .fromTo(
        b.orbit,
        { autoAlpha: 1, rotation: -SWING * d },
        { rotation: 0, duration: 0.74, ease: "power3.out" },
        0.18
      )

    tl.to(a.t1, { clipPath: HIDE_1, duration: 0.34, ease: "power2.in" }, 0)
      .to(a.t2, { clipPath: HIDE_2, duration: 0.34, ease: "power2.in" }, 0.04)
      .to(a.eye, { autoAlpha: 0, duration: 0.2 }, 0)
      .set(a.head, { autoAlpha: 0 }, 0.36)
      .set(b.head, { autoAlpha: 1 }, 0.36)
      .fromTo(
        b.eye,
        { autoAlpha: 0, y: 6 },
        { autoAlpha: 1, y: 0, duration: 0.34, ease: "power2.out" },
        0.38
      )
      .fromTo(
        b.t1,
        { clipPath: HIDE_1 },
        { clipPath: SHOW, duration: 0.56, ease: "power3.out" },
        0.38
      )
      .fromTo(
        b.t2,
        { clipPath: HIDE_2 },
        { clipPath: SHOW, duration: 0.56, ease: "power3.out" },
        0.44
      )

    tl.to(
      a.body,
      { autoAlpha: 0, y: -6, duration: 0.24, ease: "power1.in" },
      0.04
    ).set(b.body, { autoAlpha: 1, y: 0 }, 0.28)
    if (b.body) {
      gsap.set(b.body.children, { clearProps: "opacity,visibility,transform" })
      tl.fromTo(
        b.body.children,
        { autoAlpha: 0, y: 10 },
        { autoAlpha: 1, y: 0, duration: 0.42, stagger: 0.045, ease: "power2.out" },
        0.28
      )
    }

    tl.to(
      arc.current,
      {
        a0: ARC_SWEEP[0],
        a1: ARC_SWEEP[1],
        duration: 0.44,
        ease: "power2.inOut",
        onUpdate: drawArc,
      },
      0
    ).to(
      arc.current,
      {
        a0: rest[0],
        a1: rest[1],
        duration: 0.68,
        ease: "power3.out",
        onUpdate: drawArc,
      },
      0.44
    )

    if (arcRef.current) {
      tl.to(arcRef.current, { fill: tint, duration: 0.85, ease: "power1.inOut" }, 0.08)
    }

    shown.current = to
  }, [index, n, dishes])

  useEffect(() => {
    return () => {
      tlRef.current?.kill()
    }
  }, [])

  const select = useCallback((next: number, dir: 1 | -1) => {
    if (next === indexRef.current) return
    dirRef.current = dir
    indexRef.current = next
    setIndex(next)
    onChangeRef.current?.(next)
  }, [])

  const steps = scrollSteps(n, loop)

  useEffect(() => {
    const track = trackRef.current
    if (!track || steps < 1) return

    let scrollDir = 1
    let lastHeight = document.body.scrollHeight
    let refreshRaf = 0

    const trigger = ScrollTrigger.create({
      trigger: track,
      start: "top top",
      end: "bottom bottom",
      invalidateOnRefresh: true,
      snap: {
        snapTo: (value: number) => {
          if (
            document.documentElement.dataset.anchorScrolling === "1" ||
            steps < 1
          ) {
            return value
          }
          if (value <= 0.015) return 0
          if (value >= 0.985) return 1
          const scaled = value * steps
          const base = Math.floor(scaled)
          const frac = scaled - base
          if (scrollDir > 0) {
            return (frac > 0.2 ? Math.min(steps, base + 1) : base) / steps
          }
          return (frac < 0.8 ? base : Math.min(steps, base + 1)) / steps
        },
        duration: { min: 0.2, max: 0.45 },
        delay: 0.2,
        inertia: false,
        ease: "power2.out",
      },
      onUpdate: (self) => {
        scrollDir = self.direction
        const rootEl = rootRef.current
        if (rootEl) {
          rootEl.style.setProperty("--dsh-prog", self.progress.toFixed(4))
          if (!reducedRef.current) {
            const f = self.progress * steps
            const nearest = Math.round(f)
            const offset = Math.max(-1, Math.min(1, (f - nearest) * 2))
            rootEl.style.setProperty("--dsh-tilt", offset.toFixed(3))
          }
        }

        if (loop && self.progress >= 1 && self.direction > 0) {
          segRef.current = 0
          self.scroll(self.start + 1)
          select(0, 1)
          return
        }
        const seg = Math.round(self.progress * steps)
        if (seg === segRef.current) return
        const dir = seg > segRef.current ? 1 : -1
        segRef.current = seg
        select(wrapIndex(seg, n), dir)
      },
      onLeave: () => {
        rootRef.current?.style.setProperty("--dsh-prog", "1")
        rootRef.current?.style.setProperty("--dsh-tilt", "0")
      },
      onLeaveBack: () => {
        rootRef.current?.style.setProperty("--dsh-prog", "0")
        rootRef.current?.style.setProperty("--dsh-tilt", "0")
      },
    })

    const scheduleRefresh = () => {
      cancelAnimationFrame(refreshRaf)
      refreshRaf = requestAnimationFrame(() => {
        ScrollTrigger.refresh()
      })
    }

    const bodyRo = new ResizeObserver(() => {
      if (document.body.scrollHeight !== lastHeight) {
        lastHeight = document.body.scrollHeight
        scheduleRefresh()
      }
    })
    bodyRo.observe(document.body)

    document.fonts?.ready.then(() => {
      scheduleRefresh()
    })
    window.addEventListener("load", scheduleRefresh)

    let raf = 0
    const onWheel = (e: WheelEvent) => {
      const y = trigger.scroll()
      if (!loop || e.deltaY >= 0 || y < trigger.start - 1 || y > trigger.start + 1) {
        return
      }
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        segRef.current = n - 1
        trigger.scroll(
          trigger.start + ((trigger.end - trigger.start) * (n - 1)) / steps
        )
        select(n - 1, -1)
      })
    }

    window.addEventListener("wheel", onWheel, { passive: true })
    stRef.current = trigger
    return () => {
      cancelAnimationFrame(raf)
      cancelAnimationFrame(refreshRaf)
      bodyRo.disconnect()
      window.removeEventListener("load", scheduleRefresh)
      window.removeEventListener("wheel", onWheel)
      trigger.kill()
      stRef.current = null
    }
  }, [steps, loop, n, select])

  const go = (to: number, dir?: 1 | -1) => {
    if (n < 2) return
    const next = wrapIndex(to, n)
    if (next === index) return
    const st = stRef.current
    const viewH = rootRef.current?.clientHeight ?? window.innerHeight
    const y = st ? st.scroll() : 0
    const seg = segmentFor(next, segRef.current, n, loop)
    segRef.current = seg

    if (rootRef.current && steps > 0) {
      rootRef.current.style.setProperty("--dsh-prog", (seg / steps).toFixed(4))
      rootRef.current.style.setProperty("--dsh-tilt", "0")
    }

    if (
      st &&
      steps > 0 &&
      y >= st.start - viewH * 0.75 &&
      y <= st.end + viewH * 0.75
    ) {
      document.documentElement.dataset.anchorScrolling = "1"
      st.scroll(st.start + ((st.end - st.start) * seg) / steps)
      requestAnimationFrame(() => {
        delete document.documentElement.dataset.anchorScrolling
      })
    }
    select(next, dir ?? stepDirection(index, next, n))
  }

  const step = (d: 1 | -1) => go(index + d, d)

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape") {
      if (inspectOpen) {
        setInspectOpen(false)
        return
      }
      if (indexOpen) {
        setIndexOpen(false)
        return
      }
    }
    if (e.key === "ArrowRight") {
      e.preventDefault()
      step(1)
    } else if (e.key === "ArrowLeft") {
      e.preventDefault()
      step(-1)
    }
  }

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    swipe.current = { x: e.clientX, y: e.clientY }
  }

  const onPointerUp = (e: PointerEvent<HTMLDivElement>) => {
    const s = swipe.current
    swipe.current = null
    if (!s) return
    const dx = e.clientX - s.x
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(e.clientY - s.y) * 1.4) {
      step(dx < 0 ? 1 : -1)
    }
  }

  const start = stripStart(index, n, VISIBLE)
  const dish = dishes[index]
  const formattedCounter = `${String(index + 1).padStart(2, "0")} / ${String(n).padStart(2, "0")}`

  return (
    <section
      id={id}
      ref={trackRef}
      aria-label={ariaLabel}
      className={"dsh-trk" + (className ? " " + className : "")}
      style={
        {
          height: "calc(" + height + " * " + (1 + steps * SCROLL_PER_ITEM) + ")",
        } as CSSVars
      }
    >
      <div
        ref={rootRef}
        className={"dsh-root" + (fontSrc ? " has-custom-font" : "")}
        style={{ height }}
        role="region"
        aria-roledescription="carousel"
        aria-label={ariaLabel}
        tabIndex={0}
        onKeyDown={onKeyDown}
      >
        <style>
          {(fontSrc
            ? `@font-face{font-family:${CUSTOM_FONT};src:url(${fontSrc}) format('woff2');font-weight:100 900;font-display:swap}`
            : "") + CSS}
        </style>

        {backdrop ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            className="dsh-bd"
            src={backdrop}
            alt=""
            width={1200}
            height={900}
          />
        ) : null}
        {backdrop ? <div className="dsh-dim" /> : null}
        {backdrop ? <div className="dsh-wash" /> : null}

        <div className="dsh-canvas">
          <svg className="dsh-arc" viewBox="0 0 960 520" aria-hidden="true">
            <path ref={arcRef} style={{ opacity: 0.52 }} />
          </svg>

          {sectionTag ? (
            <div className="dsh-eyebrow-top">
              <span className="dsh-eyebrow-dot" aria-hidden="true" />
              <span>{sectionTag}</span>
            </div>
          ) : null}

          <div className="dsh-top">
            <span className="dsh-count-pill">{formattedCounter}</span>
            <button
              type="button"
              className="dsh-btn"
              aria-label="Toggle project index"
              aria-expanded={indexOpen}
              onClick={() => setIndexOpen((prev) => !prev)}
            >
              {Icon.grid}
            </button>
            <button
              type="button"
              className="dsh-btn"
              aria-label="Next build"
              onClick={() => {
                setIndexOpen(false)
                step(1)
              }}
            >
              {Icon.nextCircle}
            </button>
          </div>

          <div className="dsh-rail" aria-hidden="true">
            <span className="dsh-rail-fill" />
          </div>

          <div className="dsh-pager" role="tablist" aria-label="Select item">
            {dishes.map((d, i) => (
              <button
                key={`${d.title}-${d.subtitle}`}
                type="button"
                role="tab"
                className="dsh-btn dsh-dot"
                aria-selected={i === index}
                aria-current={i === index ? "true" : undefined}
                aria-label={`${d.title} ${d.subtitle}`}
                onClick={() => go(i)}
              >
                <i />
              </button>
            ))}
          </div>

          <div
            className="dsh-plates"
            onPointerDown={onPointerDown}
            onPointerUp={onPointerUp}
            onPointerCancel={() => {
              swipe.current = null
            }}
          >
            {dishes.map((d, i) => (
              <div
                key={`${d.title}-${d.subtitle}`}
                ref={(el) => {
                  orbits.current[i] = el
                }}
                className="dsh-orbit"
                aria-hidden={i !== index}
              >
                <PlateMedia item={d} imgClass="dsh-plate-media" />
              </div>
            ))}
          </div>

          <div className="dsh-head" aria-live="polite">
            {dishes.map((d, i) => (
              <div
                key={`${d.title}-${d.subtitle}`}
                ref={(el) => {
                  heads.current[i] = el
                }}
                className="dsh-hd"
                aria-hidden={i !== index}
              >
                <p className="dsh-eye">
                  {d.eyebrow ?? `#${i + 1} Featured build`}
                </p>
                <h2 style={{ margin: 0, font: "inherit" }}>
                  <span
                    className="dsh-t1"
                    style={{
                      fontSize: fitSize(d.title.length, 56, 330, 0.56) + "px",
                    }}
                  >
                    {d.title}
                  </span>
                  <span
                    className="dsh-t2"
                    style={{
                      fontSize:
                        fitSize(d.subtitle.length, 62, 320, 0.64) + "px",
                    }}
                  >
                    {d.subtitle}
                  </span>
                </h2>
              </div>
            ))}
          </div>

          <div className="dsh-acts">
            <button
              type="button"
              className="dsh-btn is-primary"
              onClick={() => {
                if (!dish) return
                if (onPlay) {
                  onPlay(dish, index)
                } else if (dish.details) {
                  setInspectOpen(true)
                }
              }}
            >
              {Icon.play}
              {primaryActionLabel}
            </button>
            <button
              type="button"
              className={
                "dsh-btn" + (tab === "ingredients" ? " is-active" : "")
              }
              onClick={() => {
                if (!dish) return
                if (onOrder) {
                  onOrder(dish, index)
                } else {
                  setTab((prev) =>
                    prev === "overview" ? "ingredients" : "overview"
                  )
                }
              }}
            >
              {Icon.layers}
              {secondaryActionLabel}
            </button>
          </div>

          <div className="dsh-card">
            <div className="dsh-tabs" role="tablist" aria-label="Details">
              {(["overview", "ingredients"] as const).map((t, idx) => (
                <button
                  key={t}
                  type="button"
                  role="tab"
                  className="dsh-btn dsh-tab"
                  aria-selected={tab === t}
                  onClick={() => setTab(t)}
                >
                  {tabs[idx]}
                </button>
              ))}
            </div>

            <div className="dsh-bodies">
              {dishes.map((d, i) => (
                <div
                  key={`${d.title}-${d.subtitle}`}
                  ref={(el) => {
                    bodies.current[i] = el
                  }}
                  className="dsh-body"
                  aria-hidden={i !== index}
                >
                  <div className="dsh-rate">
                    <div
                      className="dsh-badge"
                      style={{ background: d.accent }}
                    >
                      <span
                        className="dsh-num"
                        aria-label={`Score ${d.rating.toFixed(1)} ${d.ratingScaleLabel ?? "out of 10"}`}
                      >
                        {d.rating.toFixed(1)}
                      </span>
                      <svg viewBox="0 0 24 24" aria-hidden="true">
                        <path d="m12 2.5 2.9 6 6.6.8-4.9 4.6 1.3 6.6L12 17.2l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z" />
                      </svg>
                    </div>
                  </div>

                  <p className="dsh-chef">{d.chef}</p>
                  <p className="dsh-kit">{d.kitchen ?? "\u00A0"}</p>

                  {tab === "overview" || !d.ingredients?.length ? (
                    <p className="dsh-desc">{d.description}</p>
                  ) : (
                    <ul className="dsh-ing">
                      {d.ingredients.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  )}

                  <div className="dsh-react">
                    <button
                      type="button"
                      className="dsh-btn dsh-like"
                      aria-pressed={!!liked[i]}
                      tabIndex={i === index ? 0 : -1}
                      onClick={() => {
                        setLiked((s) => ({ ...s, [i]: !s[i] }))
                        setDisliked((s) => ({ ...s, [i]: false }))
                      }}
                    >
                      {Icon.up}
                      {d.likes + (liked[i] ? 1 : 0)} {reactionLabel}
                    </button>
                    <button
                      type="button"
                      className="dsh-btn dsh-meh"
                      aria-pressed={!!disliked[i]}
                      aria-label="Skip feedback"
                      tabIndex={i === index ? 0 : -1}
                      onClick={() => {
                        setDisliked((s) => ({ ...s, [i]: !s[i] }))
                        setLiked((s) => ({ ...s, [i]: false }))
                      }}
                    >
                      {Icon.down}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="dsh-strip">
            <button
              type="button"
              className="dsh-btn dsh-arrow"
              aria-label="Previous item"
              onClick={() => step(-1)}
            >
              <svg viewBox="0 0 12 16" aria-hidden="true">
                <path d="M11 0v16L0 8z" />
              </svg>
            </button>
            <div className="dsh-win">
              <div
                className="dsh-track"
                style={{ transform: `translateX(${-start * ITEM}px)` }}
              >
                {dishes.map((d, i) => (
                  <div key={`${d.title}-${d.subtitle}`} className="dsh-th">
                    <button
                      type="button"
                      className="dsh-btn"
                      aria-current={i === index ? "true" : undefined}
                      onClick={() => go(i)}
                    >
                      <PlateMedia item={d} imgClass="dsh-thumb-media" />
                      <span>{d.label ?? `${d.title} ${d.subtitle}`}</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>
            <button
              type="button"
              className="dsh-btn dsh-arrow"
              aria-label="Next item"
              onClick={() => step(1)}
            >
              <svg viewBox="0 0 12 16" aria-hidden="true">
                <path d="M1 0v16l11-8z" />
              </svg>
            </button>
          </div>
        </div>

        {indexOpen ? (
          <div className="dsh-popover" role="dialog" aria-label="Quick index">
            <div className="dsh-pop-head">
              <span>{indexLabel}</span>
              <button
                type="button"
                className="dsh-btn"
                onClick={() => setIndexOpen(false)}
              >
                Close
              </button>
            </div>
            <div className="dsh-pop-list">
              {dishes.map((d, i) => (
                <button
                  key={`${d.title}-${d.subtitle}-pop`}
                  type="button"
                  className="dsh-btn dsh-pop-item"
                  aria-current={i === index ? "true" : undefined}
                  onClick={() => {
                    go(i)
                    setIndexOpen(false)
                  }}
                >
                  <span
                    className="dsh-pop-swatch"
                    style={{ background: d.accent }}
                    aria-hidden="true"
                  />
                  <span className="dsh-pop-title">
                    {d.title} {d.subtitle}
                  </span>
                  <span className="dsh-pop-idx">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                </button>
              ))}
            </div>
          </div>
        ) : null}

        {inspectOpen && dish?.details ? (
          <div
            className="dsh-drawer-backdrop"
            role="dialog"
            aria-modal="true"
            aria-label={`${dish.title} ${dish.subtitle} details`}
            onClick={(e) => {
              if (e.target === e.currentTarget) setInspectOpen(false)
            }}
          >
            <div className="dsh-drawer">
              <div className="dsh-drawer-top">
                <div>
                  <p className="dsh-drawer-eye">
                    {dish.eyebrow ?? `#${index + 1} Overview`} · {dish.kitchen}
                  </p>
                  <h3 className="dsh-drawer-title">
                    {dish.title} {dish.subtitle}
                  </h3>
                </div>
                <button
                  type="button"
                  className="dsh-btn dsh-drawer-close"
                  aria-label="Close details"
                  onClick={() => setInspectOpen(false)}
                >
                  &times;
                </button>
              </div>

              <div className="dsh-drawer-grid">
                <div className="dsh-drawer-block">
                  <p className="dsh-drawer-label">{drawerLabels.section1}</p>
                  <p className="dsh-drawer-text">{dish.details.challenge}</p>
                </div>
                <div className="dsh-drawer-block">
                  <p className="dsh-drawer-label">{drawerLabels.section2}</p>
                  <p className="dsh-drawer-text">{dish.details.solution}</p>
                </div>
                <div className="dsh-drawer-block">
                  <p className="dsh-drawer-label">{drawerLabels.section3}</p>
                  <p className="dsh-drawer-text">{dish.details.outcome}</p>
                  <ul className="dsh-drawer-list">
                    {dish.details.highlights.map((pt) => (
                      <li key={pt}>{pt}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="dsh-drawer-foot">
                <span className="dsh-pop-idx">
                  {dish.ingredients?.join(" · ")}
                </span>
                <a
                  href="#section-7"
                  className="dsh-drawer-link"
                  onClick={() => setInspectOpen(false)}
                >
                  {drawerLabels.footerCta}
                </a>
              </div>
            </div>
          </div>
        ) : null}

        <p className="dsh-sr" aria-live="polite">
          {dish
            ? `Item ${index + 1} of ${n}: ${dish.title} ${dish.subtitle}`
            : ""}
        </p>
      </div>
    </section>
  )
}

export default DishOrbitCarousel
