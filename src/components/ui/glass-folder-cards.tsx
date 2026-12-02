"use client"

import * as React from "react"

/**
 * Glass Folder Cards — tactile interactive three-layer folder UI.
 * Adapted cleanly for React 19 + Next.js SSR, responsive mobile clamping, and
 * native portfolio ink/cream/vermilion surfaces (#f6f4f0 / #fbf9f5 / #171412 / #ff4829)
 * while preserving the complete procedural liquid-noise painter and prop API.
 */

export type ArtPreset = "aurora" | "ember" | "dusk" | "glacier" | "verdant"

export type ArtRecipe = {
  /** `marble` folds colours through each other; `streak` pulls them into a long exposure. */
  style: "marble" | "streak"
  /** Two or more colours in the order they appear through the field. */
  colors: string[]
  /** Size of the forms. Lower is larger and calmer. */
  scale?: number
  /** How hard the field folds into itself. */
  warp?: number
  /** Direction of the flow, in radians. */
  angle?: number
  /** Specular highlight on the liquid surface, 0–1. */
  gloss?: number
  /** Dark veins along the folds, 0–1. */
  veins?: number
}

export type FolderArt = ArtPreset | ArtRecipe | "none"

export type FolderFile = {
  name: string
  /** A short second line: a stack tag, a date, or artifact type. */
  meta?: string
  /** Procedural liquid artwork or preset… */
  art?: ArtPreset | ArtRecipe
  /** …or a custom image. Without either, the sheet renders as paper rules. */
  image?: string
  /** Optional anchor or URL rendered as a link when the folder is open. */
  href?: string
}

export type FolderMenuItem = {
  label: string
  onSelect?: () => void
  /** Highlighted in accent red for destructive/reset actions. */
  danger?: boolean
}

export type GlassFolderProps = {
  label?: string
  /** Secondary line below title. Defaults to file count. */
  meta?: string
  /** `light` is warm milk glass, `dark` is smoked obsidian glass. */
  tone?: "light" | "dark"
  /** Back-panel artwork: preset name, recipe, or `none`. */
  art?: FolderArt
  /** Seed variation for procedural noise generation. */
  seed?: number
  /** Custom back-panel picture instead of procedural artwork. */
  image?: string
  /** Initial folder contents. */
  files?: FolderFile[]
  /** `add` drops new sheets in, `more` opens a menu, `none` hides action key. */
  action?: "add" | "more" | "none"
  /** Custom factory invoked when `+` is clicked. */
  onAdd?: (files: FolderFile[]) => FolderFile | void
  onFilesChange?: (files: FolderFile[]) => void
  /** Items for the `more` menu. Open/Close toggle is prepended automatically. */
  menu?: FolderMenuItem[]
  /** Position of the folder label on the frosted front panel. */
  labelPlacement?: "bottom-left" | "top-left" | "top-right"
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** Explicit multi-stage state: 0 = closed, 1 = exposure peek, 2 = fanned open. */
  stage?: 0 | 1 | 2
  defaultStage?: 0 | 1 | 2
  onStageChange?: (stage: 0 | 1 | 2) => void
  /** Invoked on the 3rd click while fanned open (`stage === 2`). */
  onThirdClick?: () => void
  /** Called when an internal sheet is activated while the folder is fanned open. */
  onFileSelect?: (file: FolderFile, index: number) => void
  /** Maximum width in px; shrinks gracefully if container is narrower. */
  width?: number
  /** Assemble the first time it scrolls into view. */
  appear?: boolean
  /** Entrance delay in ms for staggering a row of folders. */
  appearDelay?: number
  className?: string
  style?: React.CSSProperties
}

type FolderEntry = {
  id: number
  file: FolderFile
}

// #region art
export const ART_PRESETS: Record<ArtPreset, ArtRecipe> = {
  aurora: {
    style: "streak",
    colors: ["#f6f4f0", "#f8dccb", "#ff4829", "#2a1e2a", "#4e5d73", "#c7dce9", "#fbf9f5"],
    scale: 0.7,
    warp: 1.4,
    angle: -0.62,
    gloss: 0.18,
    veins: 0,
  },
  ember: {
    style: "marble",
    colors: ["#171412", "#2b2421", "#544943", "#1e1917", "#b82814", "#ff4829", "#f8dccb"],
    scale: 0.62,
    warp: 3.2,
    angle: -0.5,
    gloss: 0.52,
    veins: 0.55,
  },
  dusk: {
    style: "marble",
    colors: ["#171412", "#473754", "#9887b0", "#2d2128", "#cc492d", "#eab08a", "#fbf9f5"],
    scale: 0.75,
    warp: 3.4,
    angle: 0.8,
    gloss: 0.45,
    veins: 0.45,
  },
  glacier: {
    style: "streak",
    colors: ["#fbf9f5", "#efe9df", "#c7dce9", "#f6f4f0", "#d4cabd", "#ffffff"],
    scale: 0.7,
    warp: 1.6,
    angle: 0.35,
    gloss: 0.22,
    veins: 0,
  },
  verdant: {
    style: "marble",
    colors: ["#171412", "#2c4234", "#5c8064", "#1d221c", "#b88a4a", "#e8d29a", "#f6f4f0"],
    scale: 0.7,
    warp: 3.2,
    angle: 2.1,
    gloss: 0.46,
    veins: 0.45,
  },
}

/** `#rgb` or `#rrggbb` to an RGB triple. */
export function hexToRgb(hex: string): [number, number, number] {
  let h = hex.trim().replace(/^#/, "")
  if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2]
  const n = /^[0-9a-f]{6}$/i.test(h) ? parseInt(h, 16) : 0x808080
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

/** Deterministic PRNG (mulberry32). */
export function rng(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** FNV-1a string hash for deterministic per-sheet jitter and art seeds. */
export function hashString(s: string): number {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619)
  return h >>> 0
}

function makeFbm(seed: number): (x: number, y: number, octaves: number) => number {
  const r = rng(seed)
  const perm = new Uint8Array(512)
  const grad = new Float32Array(512)
  const p: number[] = []
  for (let i = 0; i < 256; i++) p.push(i)
  for (let i = 255; i > 0; i--) {
    const j = Math.floor(r() * (i + 1))
    const t = p[i]
    p[i] = p[j]
    p[j] = t
  }
  for (let i = 0; i < 512; i++) perm[i] = p[i & 255]
  for (let i = 0; i < 256; i++) {
    const a = r() * Math.PI * 2
    grad[i * 2] = Math.cos(a)
    grad[i * 2 + 1] = Math.sin(a)
  }
  const noise = (x: number, y: number): number => {
    const xi = Math.floor(x)
    const yi = Math.floor(y)
    const xf = x - xi
    const yf = y - yi
    const X = xi & 255
    const Y = yi & 255
    const h00 = perm[X + perm[Y]] * 2
    const h10 = perm[X + 1 + perm[Y]] * 2
    const h01 = perm[X + perm[Y + 1]] * 2
    const h11 = perm[X + 1 + perm[Y + 1]] * 2
    const d00 = grad[h00] * xf + grad[h00 + 1] * yf
    const d10 = grad[h10] * (xf - 1) + grad[h10 + 1] * yf
    const d01 = grad[h01] * xf + grad[h01 + 1] * (yf - 1)
    const d11 = grad[h11] * (xf - 1) + grad[h11 + 1] * (yf - 1)
    const u = xf * xf * xf * (xf * (xf * 6 - 15) + 10)
    const v = yf * yf * yf * (yf * (yf * 6 - 15) + 10)
    return d00 + u * (d10 - d00) + v * (d01 - d00 + u * (d11 - d01 - d10 + d00))
  }
  return (x, y, octaves) => {
    let sum = 0
    let amp = 0.5
    for (let i = 0; i < octaves; i++) {
      sum += amp * noise(x, y)
      const nx = 1.6 * x + 1.2 * y + 7.1
      y = -1.2 * x + 1.6 * y + 3.3
      x = nx
      amp *= 0.5
    }
    return sum
  }
}

export type ArtJob = {
  width: number
  height: number
  pixels: Uint8ClampedArray
  step: (rows: number) => boolean
}

export function createArtJob(width: number, height: number, recipe: ArtRecipe, seed: number): ArtJob {
  const w = Math.max(1, Math.round(width))
  const h = Math.max(1, Math.round(height))
  const colors = recipe.colors.length >= 2 ? recipe.colors : ["#171412", "#f6f4f0"]
  const stops = colors.map((c, i) => ({ t: i / (colors.length - 1), c: hexToRgb(c) }))
  const scale = recipe.scale ?? 0.7
  const warp = recipe.warp ?? 3
  const gloss = recipe.gloss ?? 0.4
  const veins = recipe.veins ?? 0
  const streak = recipe.style === "streak"
  const fbm = makeFbm(seed * 977 + 13)
  const r = rng(seed + 1)
  const ox = r() * 50
  const oy = r() * 50
  const angle = (recipe.angle ?? 0) + (r() - 0.5) * 0.5
  const ca = Math.cos(angle)
  const sa = Math.sin(angle)
  const m = Math.min(w, h)
  const gw = Math.ceil(w / 2) + 3
  const gh = Math.ceil(h / 2) + 3
  const G = new Float32Array(gw * gh)
  const GQ = new Float32Array(gw * gh)
  const F = new Float32Array(w * h)
  const Q = new Float32Array(w * h)
  const pixels = new Uint8ClampedArray(w * h * 4)
  let row = 0

  const field = (gy: number) => {
    for (let gx = 0; gx < gw; gx++) {
      const u = ((gx - 1) * 2 - w / 2) / m
      const v = ((gy - 1) * 2 - h / 2) / m
      let px = (u * ca - v * sa) * scale
      let py = (u * sa + v * ca) * scale
      if (streak) {
        px *= 0.14
        py *= 2.2
      }
      px += ox
      py += oy
      const qx = fbm(px, py, 3)
      const qy = fbm(px + 5.2, py + 1.3, 3)
      const rx = fbm(px + warp * qx + 1.7, py + warp * qy + 9.2, 3)
      const ry = fbm(px + warp * qx + 8.3, py + warp * qy + 2.8, 3)
      G[gy * gw + gx] = fbm(px + warp * rx, py + warp * ry, 4)
      GQ[gy * gw + gx] = Math.sqrt(qx * qx + qy * qy)
    }
  }

  const upsample = () => {
    const cr = (a: number, b: number, c: number, d: number) => (-a + 9 * b + 9 * c - d) / 16
    const T = new Float32Array(w * gh)
    for (let gy = 0; gy < gh; gy++) {
      const r = gy * gw
      for (let x = 0; x < w; x++) {
        const c = (x >> 1) + 1
        T[gy * w + x] = x & 1 ? cr(G[r + c - 1], G[r + c], G[r + c + 1], G[r + c + 2]) : G[r + c]
      }
    }
    for (let y = 0; y < h; y++) {
      const c = (y >> 1) + 1
      for (let x = 0; x < w; x++) {
        F[y * w + x] =
          y & 1 ? cr(T[(c - 1) * w + x], T[c * w + x], T[(c + 1) * w + x], T[(c + 2) * w + x]) : T[c * w + x]
        const gx = (x >> 1) + 1
        const q0 = GQ[c * gw + gx]
        const qx = x & 1 ? (q0 + GQ[c * gw + gx + 1]) / 2 : q0
        const q1 = y & 1 ? (x & 1 ? (GQ[(c + 1) * gw + gx] + GQ[(c + 1) * gw + gx + 1]) / 2 : GQ[(c + 1) * gw + gx]) : qx
        Q[y * w + x] = (qx + q1) / 2
      }
    }
  }

  const colorize = () => {
    const sample: number[] = []
    const stride = Math.max(1, Math.floor(F.length / 4096))
    for (let i = 0; i < F.length; i += stride) sample.push(F[i])
    sample.sort((a, b) => a - b)
    const lo = sample[Math.floor(sample.length * 0.02)]
    const hi = sample[Math.floor(sample.length * 0.98)]
    const k = 1 / (hi - lo || 1)
    const lx = -0.55
    const ly = -0.65
    const lz = 0.52
    const slope = k * m * 0.012
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const i = y * w + x
        let t = (F[i] - lo) * k
        t = t < 0 ? 0 : t > 1 ? 1 : t
        let j = 1
        while (j < stops.length - 1 && stops[j].t < t) j++
        const a = stops[j - 1]
        const b = stops[j]
        let f = (t - a.t) / (b.t - a.t || 1)
        f = f < 0 ? 0 : f > 1 ? 1 : f
        f = f * f * (3 - 2 * f)
        const gx = (F[x < w - 1 ? i + 1 : i] - F[x > 0 ? i - 1 : i]) * slope
        const gy = (F[y < h - 1 ? i + w : i] - F[y > 0 ? i - w : i]) * slope
        const nd = (-gx * lx - gy * ly + lz) / Math.sqrt(gx * gx + gy * gy + 1)
        const spec = Math.pow(nd > 0 ? nd : 0, 24) * gloss * 255
        const silk = 1 + 0.035 * Math.sin(t * 150 + Q[i] * 24)
        const vein = veins * Math.max(0, 1 - Math.abs(Q[i] - 0.42) * 14) * 0.6
        const lit = (0.82 + 0.28 * nd) * silk * (1 - vein)
        pixels[i * 4] = (a.c[0] + (b.c[0] - a.c[0]) * f) * lit + spec
        pixels[i * 4 + 1] = (a.c[1] + (b.c[1] - a.c[1]) * f) * lit + spec
        pixels[i * 4 + 2] = (a.c[2] + (b.c[2] - a.c[2]) * f) * lit + spec
        pixels[i * 4 + 3] = 255
      }
    }
  }

  const step = (rows: number): boolean => {
    if (row >= gh) return true
    const end = Math.min(gh, row + Math.max(1, rows))
    while (row < end) field(row++)
    if (row < gh) return false
    upsample()
    colorize()
    return true
  }

  return { width: w, height: h, pixels, step }
}

/** Fanning slot along [-1 .. 1] across the visible stack. */
export function fanSlot(index: number, count: number): number {
  return count <= 1 ? 0 : (index / (count - 1)) * 2 - 1
}
// #endregion

const recipeOf = (art: ArtPreset | ArtRecipe): ArtRecipe => (typeof art === "string" ? ART_PRESETS[art] : art)

type Painted = HTMLCanvasElement
const artCache = new Map<string, Promise<Painted>>()
const queue: { job: ArtJob; priority: number; done: (c: Painted) => void }[] = []
let pumping = false

function pump() {
  if (pumping) return
  pumping = true
  const tick = () => {
    const until = performance.now() + 7
    while (queue.length && performance.now() < until) {
      const head = queue[0]
      if (head.job.step(4)) {
        queue.shift()
        const c = document.createElement("canvas")
        c.width = head.job.width
        c.height = head.job.height
        c.getContext("2d")?.putImageData(
          new ImageData(head.job.pixels as Uint8ClampedArray<ArrayBuffer>, c.width, c.height),
          0,
          0
        )
        head.done(c)
      }
    }
    if (queue.length) requestAnimationFrame(tick)
    else pumping = false
  }
  requestAnimationFrame(tick)
}

function paint(recipe: ArtRecipe, seed: number, w: number, h: number, priority: number): Promise<Painted> {
  const key = JSON.stringify([recipe, seed, w, h])
  let p = artCache.get(key)
  if (!p) {
    p = new Promise<Painted>((done) => {
      let at = queue.length
      while (at > 1 && queue[at - 1].priority > priority) at--
      queue.splice(at, 0, { job: createArtJob(w, h, recipe, seed), priority, done })
      pump()
    })
    artCache.set(key, p)
  }
  return p
}

function ArtCanvas({
  art,
  seed,
  w,
  h,
  scale,
  priority,
  className,
}: {
  art: ArtPreset | ArtRecipe
  seed: number
  w: number
  h: number
  scale: number
  priority: number
  className?: string
}) {
  const ref = React.useRef<HTMLCanvasElement>(null)
  const [paintedKey, setPaintedKey] = React.useState<string | null>(null)
  const recipe = recipeOf(art)
  const recipeKey = JSON.stringify(recipe)
  const jobSignature = `${recipeKey}|${seed}|${w}|${h}|${scale.toFixed(2)}`
  const ready = paintedKey === jobSignature

  React.useEffect(() => {
    let live = true
    const dpr = Math.min(1.5, Math.max(1, window.devicePixelRatio || 1))
    const pw = Math.round(w * scale * dpr)
    const ph = Math.round(h * scale * dpr)

    paint(JSON.parse(recipeKey) as ArtRecipe, seed, pw, ph, priority).then((src) => {
      const c = ref.current
      if (!live || !c) return
      c.width = src.width
      c.height = src.height
      c.getContext("2d")?.drawImage(src, 0, 0)
      setPaintedKey(jobSignature)
    })
    return () => {
      live = false
    }
  }, [recipeKey, seed, w, h, scale, priority, jobSignature])

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className={className}
      data-ready={ready || undefined}
      style={{ width: w, height: h, maxWidth: "none" }}
    />
  )
}

const W = 340
const H = 272
const HEADROOM = 54
const FRONT_TOP = 74
const FRONT_H = H - FRONT_TOP
const SHEET_W = 272
const SHEET_H = 184

const BACK_PATH =
  "M0 56A22 22 0 0 1 22 34L146 34C170 34 172 0 198 0L318 0A22 22 0 0 1 340 22L340 250A22 22 0 0 1 318 272L22 272A22 22 0 0 1 0 250Z"
const FRONT_PATH =
  "M0 22A22 22 0 0 1 22 0L118 0C144 0 146 32 172 32L318 32A22 22 0 0 1 340 54L340 " +
  (FRONT_H - 22) +
  "A22 22 0 0 1 318 " +
  FRONT_H +
  "L22 " +
  FRONT_H +
  "A22 22 0 0 1 0 " +
  (FRONT_H - 22) +
  "Z"

const MAX_VISIBLE = 4

const SAMPLE_FILES: FolderFile[] = [
  { name: "Frontend Architecture", meta: "Next.js · React 19", art: "ember" },
  { name: "API Contracts", meta: "TypeScript · Zod", art: "dusk" },
  { name: "System Notes.md", meta: "Markdown · 2.4 KB" },
]

export default function GlassFolder({
  label = "Engineering Files",
  meta,
  tone = "light",
  art = "aurora",
  seed = 3,
  image,
  files: initialFiles = SAMPLE_FILES,
  action = "add",
  onAdd,
  onFilesChange,
  menu = [],
  labelPlacement = "bottom-left",
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  stage: stageProp,
  defaultStage,
  onStageChange,
  onThirdClick,
  onFileSelect,
  width = 340,
  appear = true,
  appearDelay = 0,
  className,
  style,
}: GlassFolderProps) {
  const uid = React.useId().replace(/:/g, "")
  const rootRef = React.useRef<HTMLDivElement>(null)
  const filesRef = React.useRef<HTMLDivElement>(null)
  const hitRef = React.useRef<HTMLButtonElement>(null)
  const keyRef = React.useRef<HTMLButtonElement>(null)
  const menuRef = React.useRef<HTMLDivElement>(null)

  const [entries, setEntries] = React.useState<FolderEntry[]>(() =>
    initialFiles.map((file, i) => ({ id: i, file }))
  )
  const nextId = React.useRef(initialFiles.length)
  const [dropped, setDropped] = React.useState<number | null>(null)
  const [bump, setBump] = React.useState(0)
  const [clampedWidth, setClampedWidth] = React.useState(width)

  const [stageState, setStageState] = React.useState<0 | 1 | 2>(
    defaultStage ?? (defaultOpen ? 2 : 0)
  )
  const stage: 0 | 1 | 2 =
    stageProp ?? (openProp !== undefined ? (openProp ? 2 : 0) : stageState)
  const open = stage === 2
  const stage2AtRef = React.useRef(0)

  React.useEffect(() => {
    if (stage === 2) {
      stage2AtRef.current = performance.now()
    }
  }, [stage])

  const setStage = React.useCallback(
    (next: 0 | 1 | 2) => {
      if (stageProp === undefined && openProp === undefined) {
        setStageState(next)
      }
      onStageChange?.(next)
      onOpenChange?.(next === 2)
    },
    [stageProp, openProp, onStageChange, onOpenChange]
  )
  const [menuOpen, setMenuOpen] = React.useState(false)
  const [entered, setEntered] = React.useState(!appear)

  const k = clampedWidth / W

  // Clamp rendered width to available container width on compact phones.
  React.useEffect(() => {
    const host = rootRef.current?.parentElement
    if (!host) return
    const sync = () => {
      const avail = host.clientWidth
      const next = avail > 0 ? Math.min(width, avail) : width
      setClampedWidth(next)
    }
    sync()
    const ro = new ResizeObserver(sync)
    ro.observe(host)
    return () => ro.disconnect()
  }, [width])

  // Assemble the first time the folder scrolls into view.
  React.useEffect(() => {
    if (!appear) return
    const el = rootRef.current
    if (!el || typeof IntersectionObserver === "undefined") {
      const raf = requestAnimationFrame(() => setEntered(true))
      return () => cancelAnimationFrame(raf)
    }
    let t = 0
    const io = new IntersectionObserver(
      (obs) => {
        if (!obs.some((e) => e.isIntersecting)) return
        io.disconnect()
        t = window.setTimeout(() => setEntered(true), appearDelay)
      },
      { threshold: 0.2 }
    )
    io.observe(el)
    return () => {
      io.disconnect()
      window.clearTimeout(t)
    }
  }, [appear, appearDelay])

  // Track pointer specular lighting without component re-renders.
  React.useEffect(() => {
    const el = rootRef.current
    if (!el) return
    let raf = 0
    let px = 0
    let py = 0
    const write = () => {
      raf = 0
      el.style.setProperty("--gf-px", px.toFixed(3))
      el.style.setProperty("--gf-py", py.toFixed(3))
    }
    const move = (e: PointerEvent) => {
      if (e.pointerType === "touch") return
      const r = el.getBoundingClientRect()
      px = ((e.clientX - r.left) / r.width) * 2 - 1
      py = ((e.clientY - r.top) / r.height) * 2 - 1
      if (!raf) raf = requestAnimationFrame(write)
    }
    const leave = () => {
      px = 0
      py = 0
      if (!raf) raf = requestAnimationFrame(write)
    }
    el.addEventListener("pointermove", move)
    el.addEventListener("pointerleave", leave)
    return () => {
      el.removeEventListener("pointermove", move)
      el.removeEventListener("pointerleave", leave)
      cancelAnimationFrame(raf)
    }
  }, [])

  // Keep closed folder sheets out of keyboard tab order.
  React.useEffect(() => {
    filesRef.current?.toggleAttribute("inert", stage === 0)
  }, [stage])

  // Close open folder or menu on Escape or outside click.
  React.useEffect(() => {
    if (stage === 0 && !menuOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return
      if (document.querySelector("[data-vault-modal]")) return
      if (menuOpen) {
        setMenuOpen(false)
        keyRef.current?.focus()
      } else {
        setStage(0)
        hitRef.current?.focus()
      }
    }
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node
      if (t instanceof Element && t.closest("[data-vault-modal]")) return
      if (menuOpen && !menuRef.current?.contains(t) && !keyRef.current?.contains(t)) {
        setMenuOpen(false)
      }
      if (stage > 0 && !menuOpen && !rootRef.current?.contains(t)) {
        setStage(0)
      }
    }
    document.addEventListener("keydown", onKey)
    document.addEventListener("pointerdown", onDown)
    return () => {
      document.removeEventListener("keydown", onKey)
      document.removeEventListener("pointerdown", onDown)
    }
  }, [stage, menuOpen, setStage])

  React.useEffect(() => {
    if (menuOpen) {
      menuRef.current?.querySelector<HTMLElement>("[role=menuitem]")?.focus()
    }
  }, [menuOpen])

  const addFile = () => {
    const currentFiles = entries.map((e) => e.file)
    const made = onAdd?.(currentFiles)
    const file: FolderFile = made || {
      name: `Spec ${currentFiles.length + 1}.md`,
      meta: "Added just now",
    }
    const id = nextId.current++
    const nextEntries = [...entries, { id, file }]
    setEntries(nextEntries)
    setDropped(id)
    setBump((b) => b + 1)
    onFilesChange?.(nextEntries.map((e) => e.file))
  }

  const menuItems: FolderMenuItem[] = [
    ...(stage === 0
      ? [{ label: "Open Project Exposure", onSelect: () => setStage(1) }]
      : stage === 1
        ? [{ label: "Fan all modules", onSelect: () => setStage(2) }]
        : []),
    ...(stage > 0
      ? [{ label: "Close folder", onSelect: () => setStage(0) }]
      : []),
    ...menu,
  ]

  const onMenuKey = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const items = Array.from(menuRef.current?.querySelectorAll<HTMLElement>("[role=menuitem]") ?? [])
    const at = items.indexOf(document.activeElement as HTMLElement)
    const go = (i: number) => {
      e.preventDefault()
      items[(i + items.length) % items.length]?.focus()
    }
    if (e.key === "ArrowDown") go(at + 1)
    else if (e.key === "ArrowUp") go(at - 1)
    else if (e.key === "Home") go(0)
    else if (e.key === "End") go(items.length - 1)
    else if (e.key === "Tab") setMenuOpen(false)
  }

  const start = Math.max(0, entries.length - MAX_VISIBLE)
  const visible = entries.slice(start)
  const count = entries.length
  const metaLine = meta ?? `${count} ${count === 1 ? "item" : "items"}`

  return (
    <div
      ref={rootRef}
      className={"gf-root" + (className ? " " + className : "")}
      data-tone={tone}
      data-stage={stage}
      data-open={open || undefined}
      data-entered={entered || undefined}
      data-place={labelPlacement}
      style={{ width: clampedWidth, height: (H + HEADROOM) * k, ...style }}
    >
      <style>{GF_CSS}</style>
      <div
        className="gf-stage"
        style={{ transform: `translateY(${HEADROOM * k}px) scale(${k})` }}
      >
        <div className="gf-tilt">
          <div className="gf-shadow" aria-hidden="true" />

          {/* Back panel with artwork */}
          <div
            className="gf-back"
            style={{ clipPath: `path('${BACK_PATH}')` }}
            aria-hidden="true"
          >
            {image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                className="gf-art"
                src={image}
                alt=""
                width={W + 24}
                height={H + 24}
                draggable={false}
              />
            ) : art !== "none" ? (
              <ArtCanvas
                className="gf-art"
                art={art}
                seed={seed}
                w={W + 24}
                h={H + 24}
                scale={k}
                priority={0}
              />
            ) : null}
            <div className="gf-back-sheen" />
          </div>
          <svg
            className="gf-rim gf-back-rim"
            viewBox={`0 0 ${W} ${H}`}
            aria-hidden="true"
          >
            <path d={BACK_PATH} />
          </svg>

          {/* Frosted front panel */}
          <div
            key={bump}
            className={"gf-front" + (bump ? " gf-front--bump" : "")}
            style={{ clipPath: `path('${FRONT_PATH}')` }}
          >
            <div className="gf-tint" aria-hidden="true" />
            <div className="gf-spec" aria-hidden="true" />
            <svg
              className="gf-rim gf-front-rim"
              viewBox={`0 0 ${W} ${FRONT_H}`}
              aria-hidden="true"
            >
              <defs>
                <linearGradient id={`gf-rim-${uid}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#fff" stopOpacity="0.95" />
                  <stop offset="0.35" stopColor="#fff" stopOpacity="0.35" />
                  <stop offset="1" stopColor="#fff" stopOpacity="0.12" />
                </linearGradient>
              </defs>
              <path d={FRONT_PATH} stroke={`url(#gf-rim-${uid})`} />
            </svg>
            <button
              ref={hitRef}
              type="button"
              className="gf-hit"
              aria-expanded={stage > 0}
              aria-label={
                stage === 0
                  ? `Open ${label} Project Exposure, ${count} ${count === 1 ? "item" : "items"}`
                  : stage === 1
                    ? `Double-click ${label} to fan project sheets`
                    : `Open ${label} full resume project popup`
              }
              onClick={(e) => {
                setMenuOpen(false)
                if (stage === 0) {
                  setStage(1)
                  return
                }
                if (stage === 1) {
                  stage2AtRef.current = performance.now()
                  setStage(2)
                  return
                }
                if (e.detail >= 2 && performance.now() - stage2AtRef.current < 380) {
                  return
                }
                if (onThirdClick) {
                  onThirdClick()
                } else {
                  setStage(0)
                }
              }}
            />
            <div className="gf-label">
              <span className="gf-title">{label}</span>
              <span className="gf-meta" key={metaLine}>
                {metaLine}
              </span>
            </div>
          </div>

          {/* Fanned sheets */}
          <div
            ref={filesRef}
            className="gf-files"
            role="list"
            aria-label={`${label} contents`}
          >
            {visible.map(({ id, file }, v) => {
              const slot = fanSlot(v, visible.length)
              const jitter = rng(hashString(file.name) + id)
              const picture = !!(file.art || file.image)
              const inner = (
                <>
                  {picture ? (
                    file.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        className="gf-sheet-art"
                        src={file.image}
                        alt=""
                        width={SHEET_W}
                        height={SHEET_H}
                        draggable={false}
                      />
                    ) : (
                      <ArtCanvas
                        className="gf-sheet-art"
                        art={file.art as ArtPreset | ArtRecipe}
                        seed={hashString(file.name) % 997}
                        w={SHEET_W}
                        h={SHEET_H}
                        scale={Math.min(k, 1.25)}
                        priority={1}
                      />
                    )
                  ) : (
                    <span className="gf-lines" aria-hidden="true">
                      <i style={{ width: "86%" }} />
                      <i style={{ width: "92%" }} />
                      <i style={{ width: "64%" }} />
                      <i style={{ width: "88%" }} />
                      <i style={{ width: "42%" }} />
                    </span>
                  )}
                  <span className="gf-sheet-head">
                    <span className="gf-sheet-name">{file.name}</span>
                    {file.meta ? <span className="gf-sheet-meta">{file.meta}</span> : null}
                  </span>
                </>
              )
              const common = {
                className:
                  "gf-sheet" +
                  (picture ? " gf-sheet--art" : "") +
                  (id === dropped ? " gf-sheet--drop" : ""),
                style: {
                  "--gf-slot": slot,
                  "--gf-depth": visible.length - 1 - v,
                  "--gf-jx": `${((jitter() - 0.5) * 10).toFixed(2)}px`,
                  "--gf-jr": `${((jitter() - 0.5) * 3.2).toFixed(2)}deg`,
                  zIndex: v + 1,
                } as React.CSSProperties,
                onAnimationEnd: id === dropped ? () => setDropped(null) : undefined,
              }
              return (
                <div key={id} role="listitem" className="gf-sheet-slot">
                  {file.href ? (
                    <a
                      {...common}
                      href={file.href}
                      onClick={(e) => {
                        if (stage < 2) {
                          e.preventDefault()
                          setStage(2)
                          return
                        }
                        onFileSelect?.(file, start + v)
                      }}
                    >
                      {inner}
                    </a>
                  ) : (
                    <button
                      {...common}
                      type="button"
                      onClick={() => {
                        if (stage < 2) {
                          setStage(2)
                          return
                        }
                        onFileSelect?.(file, start + v)
                      }}
                    >
                      {inner}
                    </button>
                  )}
                </div>
              )
            })}
          </div>

          {action !== "none" ? (
            <button
              ref={keyRef}
              type="button"
              className={`gf-key gf-key--${action}`}
              aria-label={
                action === "add"
                  ? `Add a note to ${label}`
                  : `More options for ${label}`
              }
              aria-haspopup={action === "more" ? "menu" : undefined}
              aria-expanded={action === "more" ? menuOpen : undefined}
              aria-controls={action === "more" ? `gf-menu-${uid}` : undefined}
              onClick={() => (action === "add" ? addFile() : setMenuOpen((m) => !m))}
            >
              {action === "add" ? (
                <svg key={bump} className="gf-glyph gf-glyph--plus" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M12 4.5v15M4.5 12h15" />
                </svg>
              ) : (
                <svg className="gf-glyph gf-glyph--more" viewBox="0 0 30 12" aria-hidden="true">
                  <rect x="1" y="1.5" width="8" height="9" rx="3.4" />
                  <rect x="11" y="1.5" width="8" height="9" rx="3.4" />
                  <rect x="21" y="1.5" width="8" height="9" rx="3.4" />
                </svg>
              )}
            </button>
          ) : null}

          {action === "more" ? (
            <div
              ref={menuRef}
              id={`gf-menu-${uid}`}
              role="menu"
              aria-label={`${label} options`}
              className="gf-menu"
              data-open={menuOpen || undefined}
              onKeyDown={onMenuKey}
            >
              {menuItems.map((item, i) => (
                <button
                  key={`${item.label}-${i}`}
                  type="button"
                  role="menuitem"
                  tabIndex={menuOpen ? -1 : undefined}
                  disabled={!menuOpen}
                  className={`gf-menu-item${item.danger ? " gf-menu-item--danger" : ""}`}
                  onClick={() => {
                    setMenuOpen(false)
                    keyRef.current?.focus()
                    item.onSelect?.()
                  }}
                >
                  {item.label}
                </button>
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  )
}

const GF_CSS = `
.gf-root {
  --gf-px: 0;
  --gf-py: 0;
  --gf-ease: cubic-bezier(.2, .8, .2, 1);
  --gf-spring: cubic-bezier(.34, 1.36, .5, 1);
  --gf-hinge: 0deg;
  --gf-lift: 42px;
  --gf-spread: 0px;
  --gf-fan: 0deg;
  --gf-stack: 15px;
  --gf-ink: #171412;
  --gf-ink-soft: rgba(23, 20, 18, .58);
  --gf-accent: #ff4829;
  position: relative;
  display: inline-block;
  flex: none;
  vertical-align: top;
  font-family: var(--font-figtree), ui-sans-serif, system-ui, sans-serif;
  -webkit-font-smoothing: antialiased;
  -webkit-tap-highlight-color: transparent;
  isolation: isolate;
}
.gf-root[data-tone="dark"] {
  --gf-ink: #fbf9f5;
  --gf-ink-soft: rgba(251, 249, 245, .64);
}
.gf-root[data-stage="0"]:hover,
.gf-root[data-stage="0"]:focus-within {
  --gf-hinge: -11deg;
  --gf-lift: -34px;
  --gf-spread: 8px;
  --gf-fan: 1.4deg;
  --gf-stack: 10px;
}
.gf-root[data-stage="1"] {
  --gf-hinge: -17deg;
  --gf-lift: -56px;
  --gf-spread: 14px;
  --gf-fan: 2.2deg;
  --gf-stack: 15px;
}
.gf-root[data-open] {
  --gf-hinge: -24deg;
  --gf-lift: -96px;
  --gf-spread: 40px;
  --gf-fan: 5deg;
  --gf-stack: 30px;
}
.gf-root[data-stage="0"] .gf-sheet {
  pointer-events: none;
}

.gf-stage {
  position: absolute;
  left: 0;
  top: 0;
  width: 340px;
  height: 272px;
  transform-origin: 0 0;
}
.gf-tilt {
  position: absolute;
  inset: 0;
  transform: perspective(1400px) rotateX(calc(var(--gf-py) * -3deg)) rotateY(calc(var(--gf-px) * 4deg));
  transition: transform .9s var(--gf-ease);
}

.gf-shadow {
  position: absolute;
  left: 18px;
  right: 18px;
  bottom: -6px;
  height: 60px;
  border-radius: 40px;
  background: rgba(23, 20, 18, .28);
  filter: blur(22px);
  transform: translateX(calc(var(--gf-px) * -8px));
  transition: transform .9s var(--gf-ease), opacity .9s var(--gf-ease);
}
.gf-root[data-tone="dark"] .gf-shadow { background: rgba(23, 20, 18, .54); }

.gf-back {
  position: absolute;
  inset: 0;
  overflow: hidden;
  background: linear-gradient(180deg, #efe9df 0%, #e4dcd0 100%);
}
.gf-root[data-tone="dark"] .gf-back {
  background: linear-gradient(180deg, #272220 0%, #171412 100%);
}
.gf-art {
  position: absolute;
  left: -12px;
  top: -12px;
  max-width: none;
  object-fit: cover;
  transform: translate(calc(var(--gf-px) * -7px), calc(var(--gf-py) * -6px)) scale(1.02);
  transition: transform 1.1s var(--gf-ease), opacity 1.2s var(--gf-ease), filter 1.2s var(--gf-ease);
}
canvas.gf-art { opacity: 0; filter: blur(14px) saturate(.6); }
canvas.gf-art[data-ready] { opacity: 1; filter: none; }
.gf-back-sheen {
  position: absolute;
  inset: 0;
  background:
    linear-gradient(180deg, rgba(251, 249, 245, .24) 0%, rgba(251, 249, 245, 0) 22%),
    radial-gradient(120% 80% at 80% 0%, rgba(251, 249, 245, .18), rgba(251, 249, 245, 0) 60%);
  pointer-events: none;
}

.gf-rim {
  position: absolute;
  left: 0;
  top: 0;
  max-width: none;
  overflow: visible;
  pointer-events: none;
  fill: none;
}
.gf-back-rim { width: 340px; height: 272px; }
.gf-back-rim path { stroke: rgba(251, 249, 245, .52); stroke-width: 1; }
.gf-root[data-tone="dark"] .gf-back-rim path { stroke: rgba(251, 249, 245, .16); }

.gf-files {
  position: absolute;
  inset: 0;
  z-index: 5;
  pointer-events: none;
  clip-path: inset(-400px -400px 10px -400px);
}
.gf-sheet-slot { display: contents; }
.gf-sheet {
  all: unset;
  box-sizing: border-box;
  position: absolute;
  left: 34px;
  top: 96px;
  width: 272px;
  height: 184px;
  border-radius: 16px;
  overflow: hidden;
  cursor: pointer;
  pointer-events: auto;
  background: linear-gradient(180deg, #fbf9f5 0%, #efe9df 100%);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, .9),
    0 0 0 .5px rgba(23, 20, 18, .12),
    0 10px 26px -8px rgba(23, 20, 18, .24);
  transform-origin: 50% 100%;
  transform:
    translate(calc(var(--gf-jx) + var(--gf-slot) * var(--gf-spread)), calc(var(--gf-lift) + var(--gf-depth) * var(--gf-stack) * -1))
    rotate(calc(var(--gf-jr) + var(--gf-slot) * var(--gf-fan)));
  transition:
    transform .75s var(--gf-spring) calc(var(--gf-depth) * 40ms),
    box-shadow .4s var(--gf-ease),
    translate .9s var(--gf-ease),
    opacity .9s var(--gf-ease);
}
.gf-root[data-tone="dark"] .gf-sheet {
  background: linear-gradient(180deg, #2a2522 0%, #171412 100%);
  box-shadow:
    inset 0 1px 0 rgba(251, 249, 245, .14),
    0 0 0 .5px rgba(251, 249, 245, .1),
    0 12px 28px -8px rgba(23, 20, 18, .65);
}
.gf-sheet--art { background: #171412; }
.gf-root[data-open] .gf-sheet:hover,
.gf-root[data-open] .gf-sheet:focus-visible {
  transform:
    translate(calc(var(--gf-jx) + var(--gf-slot) * var(--gf-spread)), calc(var(--gf-lift) + var(--gf-depth) * var(--gf-stack) * -1 - 18px))
    rotate(calc(var(--gf-slot) * var(--gf-fan) * .6));
  box-shadow:
    inset 0 1px 0 rgba(251, 249, 245, .9),
    0 0 0 1px rgba(255, 72, 41, .45),
    0 22px 40px -12px rgba(23, 20, 18, .38);
  transition-delay: 0s;
}
.gf-sheet:focus-visible {
  outline: 2px solid var(--gf-accent);
  outline-offset: 2px;
}
.gf-sheet-art {
  position: absolute;
  left: 0;
  top: 0;
  width: 272px;
  height: 184px;
  max-width: none;
  object-fit: cover;
  transition: opacity .9s var(--gf-ease), filter .9s var(--gf-ease);
}
canvas.gf-sheet-art { opacity: 0; filter: blur(10px); }
canvas.gf-sheet-art[data-ready] { opacity: 1; filter: none; }
.gf-sheet--art::after {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: inherit;
  background: linear-gradient(180deg, rgba(23, 20, 18, .54) 0%, rgba(23, 20, 18, 0) 38%);
  box-shadow: inset 0 0 0 1px rgba(251, 249, 245, .2);
  pointer-events: none;
}
.gf-sheet-head {
  position: absolute;
  left: 14px;
  right: 14px;
  top: 11px;
  z-index: 1;
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 10px;
  white-space: nowrap;
}
.gf-sheet-name {
  overflow: hidden;
  text-overflow: ellipsis;
  font-size: 12.5px;
  font-weight: 600;
  letter-spacing: -.01em;
  color: #171412;
}
.gf-sheet-meta {
  flex: none;
  font-family: var(--font-ibm-plex-mono), ui-monospace, monospace;
  font-size: 9.5px;
  letter-spacing: .04em;
  color: rgba(23, 20, 18, .56);
}
.gf-root[data-tone="dark"] .gf-sheet-name,
.gf-sheet--art .gf-sheet-name {
  color: #fbf9f5;
}
.gf-root[data-tone="dark"] .gf-sheet-meta,
.gf-sheet--art .gf-sheet-meta {
  color: rgba(251, 249, 245, .72);
}
.gf-lines {
  position: absolute;
  left: 14px;
  right: 14px;
  top: 40px;
  display: flex;
  flex-direction: column;
  gap: 9px;
}
.gf-lines i {
  display: block;
  height: 5px;
  border-radius: 3px;
  background: rgba(23, 20, 18, .09);
}
.gf-lines i:first-child { height: 9px; margin-bottom: 4px; background: rgba(255, 72, 41, .28); }
.gf-root[data-tone="dark"] .gf-lines i { background: rgba(251, 249, 245, .1); }
.gf-root[data-tone="dark"] .gf-lines i:first-child { background: rgba(255, 72, 41, .5); }

.gf-sheet--drop { animation: gf-drop .85s var(--gf-ease) both; }
@keyframes gf-drop {
  0% { translate: 0 -190px; rotate: -9deg; opacity: 0; }
  35% { opacity: 1; }
  72% { translate: 0 10px; rotate: 1deg; }
  100% { translate: 0 0; rotate: 0deg; opacity: 1; }
}

.gf-front {
  position: absolute;
  left: 0;
  top: 74px;
  width: 340px;
  height: 198px;
  z-index: 10;
  -webkit-backdrop-filter: blur(22px) saturate(1.45);
  backdrop-filter: blur(22px) saturate(1.45);
  transform-origin: 50% 100%;
  transform: perspective(760px) rotateX(var(--gf-hinge));
  transition: transform .8s var(--gf-spring), translate 1s var(--gf-ease), opacity 1s var(--gf-ease);
}
.gf-front--bump { animation: gf-bump .7s var(--gf-ease) .38s both; }
@keyframes gf-bump {
  0% { scale: 1; }
  35% { scale: 1.018 .975; }
  70% { scale: .996 1.006; }
  100% { scale: 1; }
}
.gf-tint {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    180deg,
    rgba(251, 249, 245, .24) 0%,
    rgba(251, 249, 245, .64) 44%,
    rgba(246, 244, 240, .94) 100%
  );
}
.gf-root[data-tone="dark"] .gf-tint {
  background: linear-gradient(
    180deg,
    rgba(23, 20, 18, .28) 0%,
    rgba(23, 20, 18, .72) 48%,
    rgba(23, 20, 18, .95) 100%
  );
}
.gf-spec {
  position: absolute;
  inset: 0;
  background: radial-gradient(
    260px 200px at calc(50% + var(--gf-px) * 46%) calc(30% + var(--gf-py) * 40%),
    rgba(255, 255, 255, .52),
    rgba(255, 255, 255, 0) 70%
  );
  mix-blend-mode: soft-light;
  opacity: .9;
  transition: background-position .6s var(--gf-ease);
  pointer-events: none;
}
.gf-root[data-tone="dark"] .gf-spec { mix-blend-mode: screen; opacity: .18; }
.gf-front-rim { width: 340px; height: 198px; }
.gf-front-rim path { stroke-width: 2.4; transition: stroke-width .3s var(--gf-ease); }
.gf-root[data-tone="dark"] .gf-front-rim { opacity: .48; }

.gf-hit {
  all: unset;
  position: absolute;
  inset: 0;
  z-index: 1;
  cursor: pointer;
}
.gf-hit:focus-visible ~ .gf-label .gf-title {
  text-decoration: underline;
  text-decoration-color: var(--gf-accent);
  text-decoration-thickness: 1.5px;
  text-underline-offset: 4px;
}
.gf-front:has(.gf-hit:focus-visible) .gf-front-rim path { stroke-width: 5; }

.gf-label {
  position: absolute;
  z-index: 2;
  display: flex;
  flex-direction: column;
  gap: 4px;
  max-width: 205px;
  pointer-events: none;
  color: var(--gf-ink);
}
.gf-root[data-place="bottom-left"] .gf-label { left: 28px; bottom: 32px; }
.gf-root[data-place="top-left"] .gf-label { left: 28px; top: 34px; }
.gf-root[data-place="top-right"] .gf-label { right: 32px; top: 52px; align-items: flex-start; }
.gf-title {
  font-size: 18px;
  font-weight: 600;
  line-height: 1.15;
  letter-spacing: -.015em;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.gf-meta {
  font-family: var(--font-ibm-plex-mono), ui-monospace, monospace;
  font-size: 11.5px;
  letter-spacing: .04em;
  color: var(--gf-ink-soft);
  white-space: nowrap;
  animation: gf-roll .5s var(--gf-ease) both;
}
@keyframes gf-roll {
  from { opacity: 0; translate: 0 7px; filter: blur(3px); }
  to { opacity: 1; translate: 0 0; filter: blur(0); }
}

.gf-key {
  all: unset;
  box-sizing: border-box;
  position: absolute;
  right: 22px;
  bottom: 22px;
  z-index: 12;
  width: 58px;
  height: 58px;
  border-radius: 18px;
  display: grid;
  place-items: center;
  cursor: pointer;
  transition: transform .35s var(--gf-spring), box-shadow .35s var(--gf-ease), background .35s var(--gf-ease);
}
.gf-key:hover { transform: translateY(-2px); }
.gf-key:active { transform: translateY(0) scale(.93); transition-duration: .12s; }
.gf-key:focus-visible { outline: 2px solid var(--gf-accent); outline-offset: 3px; }
.gf-key--add {
  color: #fbf9f5;
  background: radial-gradient(120% 90% at 50% 0%, #312c29 0%, #171412 60%, #0e0c0b 100%);
  box-shadow:
    inset 0 1px 0 rgba(251, 249, 245, .22),
    inset 0 -3px 8px rgba(0, 0, 0, .65),
    0 0 0 1px rgba(23, 20, 18, .75),
    0 14px 22px -8px rgba(23, 20, 18, .5),
    0 3px 6px -2px rgba(23, 20, 18, .3);
}
.gf-key--add:hover {
  background: radial-gradient(120% 90% at 50% 0%, #ff6549 0%, #ff4829 65%, #d6351a 100%);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, .3),
    0 0 0 1px rgba(255, 72, 41, .75),
    0 14px 22px -8px rgba(255, 72, 41, .45);
}
.gf-root[data-tone="dark"] .gf-key--add {
  color: #171412;
  background: radial-gradient(120% 90% at 50% 0%, #fbf9f5 0%, #efe9df 60%, #dfd6c8 100%);
  box-shadow: inset 0 1px 0 #fff, inset 0 -3px 8px rgba(23, 20, 18, .12), 0 0 0 1px rgba(23, 20, 18, .35), 0 14px 22px -8px rgba(0, 0, 0, .65);
}
.gf-key--more {
  color: #171412;
  background: linear-gradient(180deg, rgba(251, 249, 245, .94) 0%, rgba(239, 233, 223, .88) 100%);
  -webkit-backdrop-filter: blur(10px);
  backdrop-filter: blur(10px);
  box-shadow:
    inset 0 1px 0 #fff,
    inset 0 -2px 4px rgba(23, 20, 18, .06),
    0 0 0 1px rgba(23, 20, 18, .16),
    0 10px 18px -8px rgba(23, 20, 18, .26);
}
.gf-root[data-tone="dark"] .gf-key--more {
  color: #fbf9f5;
  background: linear-gradient(180deg, rgba(251, 249, 245, .16) 0%, rgba(251, 249, 245, .06) 100%);
  box-shadow: inset 0 1px 0 rgba(251, 249, 245, .22), 0 0 0 1px rgba(251, 249, 245, .12), 0 10px 18px -8px rgba(0, 0, 0, .6);
}
.gf-key--more[aria-expanded="true"] {
  transform: scale(.96);
  color: var(--gf-accent);
}
.gf-glyph { display: block; max-width: none; fill: none; stroke: currentColor; stroke-linecap: round; }
.gf-glyph--plus { width: 26px; height: 26px; stroke-width: 1.75; animation: gf-turn .6s var(--gf-spring); }
.gf-glyph--more { width: 30px; height: 12px; stroke-width: 1.7; }
@keyframes gf-turn { from { rotate: -90deg; } to { rotate: 0deg; } }

.gf-menu {
  position: absolute;
  right: 22px;
  bottom: 90px;
  z-index: 20;
  min-width: 184px;
  padding: 6px;
  border-radius: 16px;
  display: flex;
  flex-direction: column;
  background: rgba(251, 249, 245, .86);
  -webkit-backdrop-filter: blur(24px) saturate(1.5);
  backdrop-filter: blur(24px) saturate(1.5);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, .92),
    0 0 0 .5px rgba(23, 20, 18, .15),
    0 24px 48px -16px rgba(23, 20, 18, .32);
  transform-origin: 100% 100%;
  opacity: 0;
  visibility: hidden;
  transform: translateY(6px) scale(.94);
  transition: opacity .2s var(--gf-ease), transform .32s var(--gf-spring), visibility 0s .32s;
}
.gf-menu[data-open] { opacity: 1; visibility: visible; transform: none; transition-delay: 0s; }
.gf-root[data-tone="dark"] .gf-menu {
  background: rgba(29, 25, 23, .88);
  box-shadow:
    inset 0 1px 0 rgba(251, 249, 245, .1),
    0 0 0 .5px rgba(251, 249, 245, .12),
    0 24px 48px -16px rgba(0, 0, 0, .72);
}
.gf-menu-item {
  all: unset;
  box-sizing: border-box;
  padding: 9px 12px;
  border-radius: 10px;
  font-size: 13.5px;
  font-weight: 500;
  color: #171412;
  cursor: pointer;
}
.gf-root[data-tone="dark"] .gf-menu-item { color: #fbf9f5; }
.gf-menu-item:hover,
.gf-menu-item:focus-visible { background: rgba(23, 20, 18, .08); }
.gf-root[data-tone="dark"] .gf-menu-item:hover,
.gf-root[data-tone="dark"] .gf-menu-item:focus-visible { background: rgba(251, 249, 245, .1); }
.gf-menu-item--danger { color: #ff4829; }
.gf-root[data-tone="dark"] .gf-menu-item--danger { color: #ff6b4e; }

.gf-root:not([data-entered]) .gf-back,
.gf-root:not([data-entered]) .gf-back-rim { translate: 0 22px; opacity: 0; }
.gf-root:not([data-entered]) .gf-sheet { translate: 0 -120px; opacity: 0; }
.gf-root:not([data-entered]) .gf-front { translate: 0 46px; opacity: 0; }
.gf-root:not([data-entered]) .gf-key { opacity: 0; scale: .6; }
.gf-root:not([data-entered]) .gf-shadow { opacity: 0; }
.gf-back, .gf-back-rim { transition: translate 1s var(--gf-ease), opacity .9s var(--gf-ease); }
.gf-root[data-entered] .gf-sheet {
  transition-delay: calc(var(--gf-depth) * 40ms), 0s, calc(.18s + var(--gf-depth) * 90ms), calc(.18s + var(--gf-depth) * 90ms);
}
.gf-root[data-entered] .gf-front { transition-delay: 0s, .42s, .42s; }
.gf-key {
  transition: transform .35s var(--gf-spring), box-shadow .35s var(--gf-ease), background .35s var(--gf-ease), opacity .6s var(--gf-ease) .7s, scale .7s var(--gf-spring) .7s;
}

@media (prefers-reduced-motion: reduce) {
  .gf-root *, .gf-root *::before, .gf-root *::after {
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    animation: none !important;
  }
  .gf-tilt { transform: none; }
}
`
