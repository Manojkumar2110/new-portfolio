"use client";

import * as React from "react";
import gsap from "gsap";
import type {
  BlueprintAboutData,
  BlueprintAgent,
  BlueprintLayerBar,
  BlueprintSlot,
  BlueprintToken,
} from "@/data/section2";

type CSSVars = React.CSSProperties & Record<string, string | number>;
type Pt = { x: number; y: number };
type Box = { x: number; y: number; w: number; h: number };
type Tool = "arrow" | "text" | "cross" | "grab";
type Hand = {
  el: HTMLElement;
  g: HTMLElement;
  key: HTMLElement;
  frm: HTMLElement;
  badge: HTMLElement;
  x: number;
  y: number;
  t: number;
  tool: Tool;
  i: number;
  idle: number;
};
type Job = { ready?: number; who?: number };

const SLOT_LABEL: Record<BlueprintSlot, string> = {
  star: "spark.svg",
  links: "api-link.svg",
  eye: "vision.svg",
  code: "stack.svg",
};

const useIso =
  typeof window !== "undefined" ? React.useLayoutEffect : React.useEffect;

function travel(d: number): number {
  return 0.22 + 0.13 * Math.log2(1 + Math.max(0, d) / 60);
}

function chooseHand(
  hands: { x: number; y: number; t: number }[],
  p: Pt,
  ready: number
): number {
  let best = 0;
  let bestT = Infinity;
  for (let i = 0; i < hands.length; i++) {
    const h = hands[i];
    const arrive = Math.max(h.t + travel(Math.hypot(p.x - h.x, p.y - h.y)), ready);
    if (arrive < bestT - 1e-6) {
      best = i;
      bestT = arrive;
    }
  }
  return best;
}

function wordTime(word: string): number {
  return 0.04 + 0.011 * Math.min(14, word.length);
}

function exitPoint(p: Pt, w: number, h: number): Pt {
  const d = [p.x, w - p.x, p.y, h - p.y];
  const m = d.indexOf(Math.min(...d));
  if (m === 0) return { x: -70, y: p.y };
  if (m === 1) return { x: w + 70, y: p.y };
  if (m === 2) return { x: p.x, y: -70 };
  return { x: p.x, y: h + 70 };
}

function wander(seed: number): Pt {
  const s = Math.sin(seed * 12.9898) * 43758.5453;
  const t = Math.sin(seed * 78.233) * 12345.6789;
  return {
    x: (s - Math.floor(s) - 0.5) * 40,
    y: (t - Math.floor(t) - 0.5) * 28,
  };
}

function snapCell(
  x: number,
  y: number,
  size: number,
  cols: number,
  rows: number
): Pt | null {
  if (size <= 0 || x < 0 || y < 0) return null;
  const c = Math.floor(x / size);
  const r = Math.floor(y / size);
  if (c >= cols || r >= rows) return null;
  return { x: c * size, y: r * size };
}

function meridians(a: number, r: number, n: number): number[] {
  const out: number[] = [];
  for (let k = 0; k < n; k++) {
    out.push(Math.abs(Math.cos(a + (k * Math.PI) / n)) * r);
  }
  return out;
}

function boxOf(el: HTMLElement, stage: HTMLElement): Box {
  const sr = stage.getBoundingClientRect();
  const er = el.getBoundingClientRect();
  return {
    x: er.left - sr.left,
    y: er.top - sr.top,
    w: er.width,
    h: er.height,
  };
}

function director(
  tl: gsap.core.Timeline,
  stage: HTMLElement,
  handEls: HTMLElement[],
  frames: HTMLElement[],
  stageH: number
) {
  const B = (el: HTMLElement) => boxOf(el, stage);
  const W = stage.offsetWidth;
  const starts: Pt[] = [
    { x: -60, y: stageH * 0.28 },
    { x: W + 60, y: stageH * 0.65 },
    { x: W * 0.35, y: stageH + 50 },
  ];

  const hands: Hand[] = handEls.map((el, i) => {
    const p = starts[i % starts.length];
    gsap.set(el, { x: p.x, y: p.y, opacity: 1 });
    return {
      el,
      g: el.querySelector(".bp-hg") as HTMLElement,
      key: el.querySelector(".bp-key") as HTMLElement,
      frm: frames[i],
      badge: frames[i].querySelector("b") as HTMLElement,
      x: p.x,
      y: p.y,
      t: 0,
      tool: "arrow",
      i,
      idle: 0,
    };
  });

  const tool = (h: Hand, t: Tool, at: number) => {
    if (h.tool === t) return;
    tl.set(h.el, { attr: { "data-tool": t } }, Math.max(0, at));
    h.tool = t;
  };

  const click = (h: Hand, at: number) => {
    tl.to(
      h.g,
      { scale: 0.8, duration: 0.07, yoyo: true, repeat: 1, ease: "power1.out" },
      at
    );
  };

  const key = (h: Hand, label: string, at: number) => {
    tl.call(
      () => {
        h.key.textContent = label;
      },
      [],
      at
    );
    tl.fromTo(
      h.key,
      { opacity: 0, y: 4 },
      { opacity: 1, y: 0, duration: 0.14, ease: "power2.out", immediateRender: false },
      at
    );
    tl.to(h.key, { opacity: 0, duration: 0.2 }, at + 0.52);
  };

  const walk = (h: Hand, p: Pt, at: number, dur?: number) => {
    const gap = at - h.t;
    if (gap > 0.9) {
      const w = wander(h.i * 31 + ++h.idle);
      tl.to(
        h.el,
        {
          x: h.x + w.x,
          y: h.y + w.y,
          duration: Math.min(gap - 0.15, 0.9),
          ease: "sine.inOut",
        },
        h.t + 0.05
      );
      h.x += w.x;
      h.y += w.y;
    }
    const d = dur ?? travel(Math.hypot(p.x - h.x, p.y - h.y));
    tl.to(h.el, { x: p.x, duration: d, ease: "power2.inOut" }, at);
    tl.to(h.el, { y: p.y, duration: d, ease: "power1.inOut" }, at);
    h.x = p.x;
    h.y = p.y;
    h.t = at + d;
    return h.t;
  };

  const glide = (h: Hand, p: Pt, at: number, d: number, ease: string) => {
    tl.to(h.el, { x: p.x, y: p.y, duration: d, ease }, at);
    h.x = p.x;
    h.y = p.y;
    h.t = at + d;
  };

  const begin = (p: Pt, o: Job = {}) => {
    const ready = o.ready ?? 0;
    const h =
      hands[
        o.who !== undefined ? o.who % hands.length : chooseHand(hands, p, ready)
      ];
    const tr = travel(Math.hypot(p.x - h.x, p.y - h.y));
    const leave = Math.max(h.t, ready - tr);
    const at = walk(h, p, leave, tr);
    return { h, at };
  };

  const write = (units: HTMLElement[], o: Job = {}) => {
    if (!units.length) return o.ready ?? 0;
    gsap.set(units, { opacity: 0 });
    const b0 = B(units[0]);
    const { h, at } = begin({ x: b0.x, y: b0.y + b0.h * 0.55 }, o);
    tool(h, "text", at - 0.12);
    click(h, at);
    let t = at + 0.06;
    for (const u of units) {
      const b = B(u);
      const d = wordTime(u.textContent || "code");
      tl.to(
        h.el,
        { x: b.x + b.w, y: b.y + b.h * 0.55, duration: d, ease: "none" },
        t
      );
      tl.fromTo(
        u,
        { opacity: 0, y: 6 },
        {
          opacity: 1,
          y: 0,
          duration: 0.15,
          ease: "power2.out",
          immediateRender: false,
        },
        t
      );
      h.x = b.x + b.w;
      h.y = b.y + b.h * 0.55;
      t += d;
    }
    h.t = t + 0.05;
    return h.t;
  };

  const paste = (
    el: HTMLElement,
    from: Pt,
    o: Job & { ghost?: HTMLElement | null } = {}
  ) => {
    const b = B(el);
    const sel = (el.querySelector(".bp-sel") as HTMLElement) || el;
    const off = { x: from.x * b.w, y: from.y * b.h };
    const hold = { x: b.x + b.w * 0.5, y: b.y + b.h * 0.42 };
    gsap.set(el, { x: off.x, y: off.y, opacity: 0, scale: 0.94 });
    const { h, at } = begin({ x: hold.x + off.x, y: hold.y + off.y }, o);
    tool(h, "grab", at - 0.1);
    tl.to(
      el,
      { opacity: 1, scale: 1, duration: 0.18, ease: "power2.out" },
      at - 0.1
    );
    click(h, at);
    tl.set(sel, { attr: { "data-on": "1" } }, at);
    const d = Math.min(0.75, travel(Math.hypot(off.x, off.y)) + 0.06);
    const go = at + 0.24;
    tl.to(el, { x: 0, y: 0, duration: d, ease: "power3.inOut" }, go);
    glide(h, hold, go, d, "power3.inOut");
    click(h, go + d);
    key(h, "⌘V", go + d);
    if (o.ghost) tl.to(o.ghost, { opacity: 0, duration: 0.15 }, go + d);
    tl.set(sel, { attr: { "data-on": "0" } }, go + d + 0.35);
    h.t = go + d + 0.12;
    return h.t;
  };

  const sizeFrame = (
    h: Hand,
    w1: number,
    h1: number,
    at: number,
    d: number
  ) => {
    const f = h.frm;
    const st = { w: 0, h: 0 };
    const paint = () => {
      f.style.width = st.w + "px";
      f.style.height = st.h + "px";
      h.badge.textContent = Math.round(st.w) + " × " + Math.round(st.h);
    };
    tl.to(
      st,
      {
        w: w1,
        h: h1,
        duration: d,
        ease: "power2.inOut",
        onUpdate: paint,
        onStart: paint,
      },
      at
    );
  };

  const marquee = (el: HTMLElement, o: Job = {}) => {
    const b = B(el);
    gsap.set(el, { clipPath: "inset(0% 100% 100% 0%)" });
    const { h, at } = begin({ x: b.x, y: b.y }, o);
    tool(h, "cross", at - 0.12);
    click(h, at);
    const d = 0.36 + 0.09 * Math.log2(1 + (b.w + b.h) / 120);
    tl.set(h.frm, { x: b.x, y: b.y, opacity: 1 }, at + 0.02);
    sizeFrame(h, b.w, b.h, at + 0.06, d);
    tl.to(
      el,
      { clipPath: "inset(0% 0% 0% 0%)", duration: d, ease: "power2.inOut" },
      at + 0.06
    );
    glide(h, { x: b.x + b.w, y: b.y + b.h }, at + 0.06, d, "power2.inOut");
    tl.to(h.frm, { opacity: 0, duration: 0.18 }, at + 0.06 + d + 0.08);
    h.t += 0.08;
    return h.t;
  };

  const pen = (el: HTMLElement, o: Job = {}) => {
    const b = B(el);
    gsap.set(el, { scaleX: 0, transformOrigin: "0% 50%" });
    const { h, at } = begin({ x: b.x, y: b.y + b.h / 2 }, o);
    tool(h, "cross", at - 0.1);
    click(h, at);
    const d = 0.3 + 0.08 * Math.log2(1 + b.w / 40);
    tl.to(el, { scaleX: 1, duration: d, ease: "power1.inOut" }, at + 0.05);
    glide(
      h,
      { x: b.x + b.w, y: b.y + b.h / 2 },
      at + 0.05,
      d,
      "power1.inOut"
    );
    click(h, h.t);
    h.t += 0.06;
    return h.t;
  };

  const disc = (el: HTMLElement, o: Job = {}) => {
    const b = B(el);
    const c = { x: b.x + b.w / 2, y: b.y + b.h / 2 };
    gsap.set(el, { clipPath: "circle(0% at 50% 50%)" });
    const { h, at } = begin(c, o);
    tool(h, "cross", at - 0.1);
    click(h, at);
    tl.to(
      el,
      {
        clipPath: "circle(71% at 50% 50%)",
        duration: 0.65,
        ease: "power2.inOut",
      },
      at + 0.05
    );
    glide(
      h,
      { x: c.x + b.w * 0.34, y: c.y + b.h * 0.34 },
      at + 0.05,
      0.65,
      "power2.inOut"
    );
    h.t += 0.06;
    return h.t;
  };

  const leave = (after: number) => {
    let end = after;
    for (const h of hands) {
      tool(h, "arrow", Math.max(h.t, after - 0.18));
      const p = exitPoint({ x: h.x, y: h.y }, W, stageH);
      const at = Math.max(h.t, after) + 0.04 + h.i * 0.07;
      const d = travel(Math.hypot(p.x - h.x, p.y - h.y));
      tl.to(h.el, { x: p.x, y: p.y, duration: d, ease: "power2.in" }, at);
      end = Math.max(end, at + d);
    }
    return end;
  };

  return { B, write, paste, marquee, pen, disc, leave };
}

function buildSectionIntro(section: HTMLElement) {
  const tl = gsap.timeline({ paused: true });
  const all = Array.from(section.querySelectorAll(".bp-hand")) as HTMLElement[];
  const frames = Array.from(
    section.querySelectorAll(".bp-frm")
  ) as HTMLElement[];
  const stageH = Math.max(section.offsetHeight, 480);
  const count = section.offsetWidth < 720 ? Math.min(all.length, 2) : all.length;
  const D = director(tl, section, all.slice(0, count), frames, stageH);

  const q = (s: string) => section.querySelector(s) as HTMLElement | null;
  const units = (s: string) =>
    Array.from(
      section.querySelectorAll(`${s} .bp-w, ${s} .bp-ghost`)
    ) as HTMLElement[];
  const ico = (k: BlueprintSlot) =>
    q(`.bp-slot[data-slot="${k}"] .bp-obj`);
  const ghost = (k: BlueprintSlot) =>
    q(`.bp-slot[data-slot="${k}"] .bp-ghost`);

  gsap.set(Array.from(section.querySelectorAll(".bp-ghost")), { opacity: 1 });

  const run = (el: HTMLElement | null, f: (target: HTMLElement) => number) =>
    el ? f(el) : 0;

  const end1 = D.write(units(".bp-p1"), { who: 0, ready: 0.15 });
  const end2 = D.write(units(".bp-p2"), { who: 0, ready: end1 + 0.1 });

  run(q(".bp-gridpanel"), (el) => D.marquee(el, { ready: 0.2 }));
  const noteDone = run(q(".bp-note"), (el) =>
    D.paste(el, { x: 0.12, y: -0.9 }, { ready: 0.38 })
  );
  run(q(".bp-archwin"), (el) =>
    D.paste(el, { x: -0.35, y: 0.45 }, { ready: 0.65 })
  );
  run(q(".bp-wire"), (el) => D.pen(el, { ready: noteDone + 0.05 }));
  run(q(".bp-globe"), (el) => D.disc(el, { ready: 1.05 }));

  for (const k of ["star", "links"] as BlueprintSlot[]) {
    run(ico(k), (el) =>
      D.paste(
        el,
        { x: k === "star" ? -0.5 : 0.75, y: -1.1 },
        {
          ready: Math.max(0.4, end1 - (k === "star" ? 0.28 : 0.05)),
          ghost: ghost(k),
        }
      )
    );
  }
  for (const k of ["eye", "code"] as BlueprintSlot[]) {
    run(ico(k), (el) =>
      D.paste(
        el,
        { x: k === "eye" ? 0.5 : -0.9, y: 1.2 },
        {
          ready: Math.max(0.6, end2 - (k === "eye" ? 0.4 : 0.08)),
          ghost: ghost(k),
        }
      )
    );
  }

  run(q(".bp-toggle-obj"), (el) =>
    D.paste(el, { x: -0.35, y: 0.8 }, { ready: Math.max(0.7, end2 - 0.1) })
  );
  const essDone = run(q(".bp-ess"), (el) =>
    D.marquee(el, { ready: Math.max(0.8, end2 - 0.15) })
  );

  const after = Math.max(tl.duration(), end2, essDone) + 0.15;
  D.leave(after);
  return tl;
}

function SlotGlyph({ k }: { k: BlueprintSlot }) {
  if (k === "star") {
    return (
      <svg viewBox="0 0 52 44" aria-hidden="true">
        <path
          d="M22 4c1.6 10.4 4.6 13.4 15 15-10.4 1.6-13.4 4.6-15 15-1.6-10.4-4.6-13.4-15-15 10.4-1.6 13.4-4.6 15-15z"
          fill="var(--bp-accent)"
        />
        <path
          d="M40 22c.9 5.6 2.4 7.1 8 8-5.6.9-7.1 2.4-8 8-.9-5.6-2.4-7.1-8-8 5.6-.9 7.1-2.4 8-8z"
          fill="currentColor"
        />
      </svg>
    );
  }
  if (k === "links") {
    return (
      <svg viewBox="0 0 64 40" aria-hidden="true">
        {[
          ["4", "-16", "21", "currentColor"],
          ["26", "14", "43", "var(--bp-accent)"],
        ].map(([x, r, c, strokeColor]) => (
          <g key={x} transform={`rotate(${r} ${c} 20)`}>
            <rect
              x={x}
              y="9"
              width="34"
              height="22"
              rx="11"
              fill="none"
              stroke={strokeColor}
              strokeWidth="5"
            />
            <rect
              x={x}
              y="9"
              width="34"
              height="22"
              rx="11"
              fill="none"
              stroke="var(--bp-bg)"
              strokeWidth="1.6"
            />
          </g>
        ))}
      </svg>
    );
  }
  if (k === "eye") {
    return (
      <svg viewBox="0 0 84 40" aria-hidden="true">
        <path
          d="M3 20C16 5 68 5 81 20 68 35 16 35 3 20z"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        />
        <ellipse
          cx="42"
          cy="20"
          rx="26"
          ry="11"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.4"
        />
        <g className="bp-pupil">
          <ellipse
            cx="42"
            cy="20"
            rx="14"
            ry="9"
            fill="none"
            stroke="var(--bp-accent)"
            strokeWidth="1.6"
          />
          <circle cx="42" cy="20" r="5.5" fill="var(--bp-accent)" />
        </g>
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 58 44" aria-hidden="true">
      <rect
        x="2"
        y="4"
        width="54"
        height="36"
        rx="6"
        fill="var(--bp-surface)"
        stroke="currentColor"
        strokeWidth="2"
      />
      <path
        d="M21 15 13 22l8 7M37 15l8 7-8 7M31 13l-4 18"
        fill="none"
        stroke="var(--bp-accent)"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function StatementTokens({ tokens }: { tokens: BlueprintToken[] }) {
  const out: React.ReactNode[] = [];
  tokens.forEach((t, i) => {
    if (typeof t === "string") {
      t.split(/\s+/)
        .filter(Boolean)
        .forEach((w, j) => {
          out.push(
            <span key={`${i}-${j}`} className="bp-w">
              {w}
            </span>,
            " "
          );
        });
    } else if ("box" in t) {
      out.push(
        <span key={`box-${i}`} className="bp-w bp-box">
          {t.box}
        </span>,
        " "
      );
    } else {
      out.push(
        <span key={`slot-${i}`} className="bp-slot" data-slot={t.slot}>
          <i className="bp-ghost" aria-hidden="true" />
          <span className="bp-obj" data-label={SLOT_LABEL[t.slot]}>
            <span className="bp-sel">
              <span className="bp-ico">
                <SlotGlyph k={t.slot} />
              </span>
              <b className="bp-tag" aria-hidden="true">
                {SLOT_LABEL[t.slot]}
              </b>
            </span>
          </span>
        </span>,
        " "
      );
    }
  });
  return <>{out}</>;
}

const CURSOR_GLYPHS = (
  <>
    <svg className="bp-gl bp-gl-arrow" width="22" height="22" viewBox="0 0 22 22">
      <path
        d="M1.6 1.6v15.6l4.3-4.1 3.1 6.6 2.9-1.3-3-6.5h6.1z"
        fill="var(--c)"
        stroke="#f6f4f0"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
    <svg className="bp-gl bp-gl-text" width="14" height="24" viewBox="0 0 14 24">
      <path
        d="M2.5 2h3.5M8 2h3.5M7 2.5v19M2.5 22h3.5M8 22h3.5"
        fill="none"
        stroke="#f6f4f0"
        strokeWidth="4.2"
        strokeLinecap="round"
      />
      <path
        d="M2.5 2h3.5M8 2h3.5M7 2.5v19M2.5 22h3.5M8 22h3.5"
        fill="none"
        stroke="var(--c)"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
    <svg className="bp-gl bp-gl-cross" width="24" height="24" viewBox="0 0 24 24">
      <path d="M12 1v22M1 12h22" stroke="#f6f4f0" strokeWidth="4" />
      <path d="M12 1v22M1 12h22" stroke="var(--c)" strokeWidth="1.6" />
    </svg>
    <svg className="bp-gl bp-gl-grab" width="24" height="24" viewBox="0 0 24 24">
      <path
        d="M12 1.5l3.2 3.6h-2.1v5.8h5.8V8.8l3.6 3.2-3.6 3.2v-2.1h-5.8v5.8h2.1L12 22.5l-3.2-3.6h2.1v-5.8H5.1v2.1L1.5 12l3.6-3.2v2.1h5.8V5.1H8.8z"
        fill="var(--c)"
        stroke="#f6f4f0"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
    </svg>
  </>
);

function BlueprintHands({ agents }: { agents: BlueprintAgent[] }) {
  return (
    <div className="bp-hands" aria-hidden="true">
      {agents.map((a, i) => (
        <div
          key={`frm-${i}`}
          className="bp-frm"
          style={{ "--c": a.color } as CSSVars}
        >
          <b />
        </div>
      ))}
      {agents.map((a, i) => (
        <div
          key={`hand-${i}`}
          className="bp-hand"
          data-tool="arrow"
          style={{ "--c": a.color } as CSSVars}
        >
          <div className="bp-hg">{CURSOR_GLYPHS}</div>
          <span className="bp-name">{a.name}</span>
          <span className="bp-key" />
        </div>
      ))}
    </div>
  );
}

function BlueprintObj({
  className,
  label,
  depth = 0,
  drag = true,
  children,
}: {
  className: string;
  label: string;
  depth?: number;
  drag?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className={`bp-obj ${className}`}>
      <div
        className="bp-sel"
        data-drag={drag ? "" : undefined}
        title={drag ? "Drag to inspect (double-click to reset)" : undefined}
      >
        <div className="bp-par" style={{ "--d": depth } as CSSVars}>
          {children}
        </div>
        <b className="bp-tag" aria-hidden="true">
          {label}
        </b>
      </div>
    </div>
  );
}

function BlueprintGlobe() {
  const uid = React.useId().replace(/:/g, "");
  const clipId = `bp-globe-clip-${uid}`;
  const gradId = `bp-globe-grad-${uid}`;

  return (
    <svg viewBox="-14 -14 128 128" className="bp-globe-svg" aria-hidden="true">
      <defs>
        <clipPath id={clipId}>
          <circle cx="50" cy="50" r="46" />
        </clipPath>
        <radialGradient id={gradId} cx="34%" cy="30%" r="72%">
          <stop offset="0%" stopColor="#fbf9f5" />
          <stop offset="52%" stopColor="#f6f4f0" />
          <stop offset="86%" stopColor="#e5ddd0" />
          <stop offset="100%" stopColor="#d5cbbd" />
        </radialGradient>
      </defs>

      {/* Soft drafting table shadow */}
      <ellipse cx="50" cy="103" rx="34" ry="4.5" fill="rgb(23 20 18 / 0.1)" />

      {/* Outer calibrated azimuthal ring & cardinal ticks */}
      <circle
        cx="50"
        cy="50"
        r="55"
        fill="none"
        stroke="rgb(23 20 18 / 0.24)"
        strokeWidth="0.9"
        strokeDasharray="2 3.5"
      />
      <g stroke="#171412" strokeWidth="1" strokeLinecap="round" opacity="0.65">
        <line x1="50" y1="-9" x2="50" y2="-4" />
        <line x1="50" y1="104" x2="50" y2="109" />
        <line x1="-9" y1="50" x2="-4" y2="50" />
        <line x1="104" y1="50" x2="109" y2="50" />
      </g>

      {/* Rear arc of tilted vermilion orbit */}
      <g transform="rotate(-22 50 50)">
        <path
          d="M -8 50 A 58 17 0 0 1 108 50"
          fill="none"
          stroke="rgb(255 72 41 / 0.36)"
          strokeWidth="1.05"
          strokeDasharray="2.5 2.5"
        />
      </g>

      {/* Shaded 3D cream-stone sphere */}
      <circle
        cx="50"
        cy="50"
        r="46"
        fill={`url(#${gradId})`}
        stroke="#171412"
        strokeWidth="1.25"
      />

      {/* Clipped latitudes, pointer-spinning meridians, polar axis & rim sheen */}
      <g clipPath={`url(#${clipId})`} fill="none">
        {[-32, -17, 0, 17, 32].map((y) => (
          <ellipse
            key={y}
            cx="50"
            cy={50 + y}
            rx={Math.sqrt(46 * 46 - y * y)}
            ry={y === 0 ? 11.5 : Math.max(2.2, 8.2 - Math.abs(y) / 5.4)}
            stroke={y === 0 ? "rgb(23 20 18 / 0.68)" : "rgb(23 20 18 / 0.24)"}
            strokeWidth={y === 0 ? "1.1" : "0.8"}
          />
        ))}
        {[0, 1, 2, 3].map((k) => (
          <ellipse
            key={`m-${k}`}
            className="bp-mer"
            cx="50"
            cy="50"
            rx={meridians(0.35, 46, 4)[k]}
            ry="46"
            stroke={k === 0 ? "rgb(23 20 18 / 0.62)" : "rgb(23 20 18 / 0.32)"}
            strokeWidth={k === 0 ? "1.05" : "0.85"}
          />
        ))}
        <g transform="rotate(-16 50 50)">
          <line
            x1="50"
            y1="2"
            x2="50"
            y2="98"
            stroke="rgb(23 20 18 / 0.2)"
            strokeWidth="0.75"
            strokeDasharray="1.5 2.5"
          />
          <circle cx="50" cy="6.5" r="1.9" fill="#ff4829" stroke="#fbf9f5" strokeWidth="0.8" />
          <circle cx="50" cy="93.5" r="1.9" fill="#171412" stroke="#fbf9f5" strokeWidth="0.8" />
        </g>
        <path
          d="M 16 26 A 40 40 0 0 1 58 8"
          stroke="rgb(255 255 255 / 0.72)"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      </g>

      {/* Foreground arc of tilted vermilion orbit & satellite nodes */}
      <g transform="rotate(-22 50 50)">
        <path
          d="M 108 50 A 58 17 0 0 1 -8 50"
          fill="none"
          stroke="#ff4829"
          strokeWidth="1.35"
          strokeLinecap="round"
        />
        <circle cx="99.18" cy="59.01" r="5.6" fill="rgb(255 72 41 / 0.22)" />
        <circle
          cx="99.18"
          cy="59.01"
          r="2.9"
          fill="#ff4829"
          stroke="#fbf9f5"
          strokeWidth="1.1"
        />
        <circle
          cx="8.89"
          cy="62.03"
          r="1.9"
          fill="#171412"
          stroke="#fbf9f5"
          strokeWidth="0.9"
        />
      </g>
    </svg>
  );
}

function StackLayerMeter({ bars }: { bars: BlueprintLayerBar[] }) {
  return (
    <div className="bp-bars" aria-hidden="true">
      {bars.map((bar, idx) => (
        <span
          key={bar.label}
          className="bp-bar-item"
          title={`${bar.label} ${bar.fillPercent}%`}
        >
          <span
            className="bp-bar-fill"
            style={{
              width: `${bar.fillPercent}%`,
              backgroundColor:
                idx === 0 || idx === 3 ? "var(--bp-accent)" : "var(--bp-ink)",
            }}
          />
        </span>
      ))}
      <b />
    </div>
  );
}

function SystemArchitectureWindow() {
  return (
    <div className="bp-win">
      <span className="bp-winbar">
        <span className="bp-win-dots">
          <i className="is-accent" />
          <i />
          <i />
        </span>
        <span className="bp-win-title">architecture.flow</span>
      </span>
      <svg viewBox="0 0 320 175" className="bp-arch-svg" aria-hidden="true">
        <rect
          x="10"
          y="20"
          width="84"
          height="52"
          rx="4"
          fill="#fbf9f5"
          stroke="#171412"
          strokeWidth="1.5"
        />
        <text x="52" y="43" textAnchor="middle" className="bp-svg-label">
          CLIENT
        </text>
        <text x="52" y="59" textAnchor="middle" className="bp-svg-sub">
          React + UI
        </text>

        <rect
          x="118"
          y="20"
          width="84"
          height="52"
          rx="4"
          fill="#ff4829"
          stroke="#171412"
          strokeWidth="1.5"
        />
        <text
          x="160"
          y="43"
          textAnchor="middle"
          className="bp-svg-label is-light"
        >
          NEXT.JS
        </text>
        <text
          x="160"
          y="59"
          textAnchor="middle"
          className="bp-svg-sub is-light"
        >
          RSC + API
        </text>

        <rect
          x="226"
          y="20"
          width="84"
          height="52"
          rx="4"
          fill="#fbf9f5"
          stroke="#171412"
          strokeWidth="1.5"
        />
        <text x="268" y="43" textAnchor="middle" className="bp-svg-label">
          DATA
        </text>
        <text x="268" y="59" textAnchor="middle" className="bp-svg-sub">
          SQL + Cache
        </text>

        <path
          d="M94 46h24M202 46h24"
          stroke="#171412"
          strokeWidth="1.6"
          strokeDasharray="3 3"
        />
        <circle cx="106" cy="46" r="2.5" fill="#ff4829" />
        <circle cx="214" cy="46" r="2.5" fill="#ff4829" />

        <rect
          x="10"
          y="96"
          width="300"
          height="62"
          rx="4"
          fill="#efe9df"
          stroke="rgba(23,20,18,0.28)"
          strokeWidth="1.2"
        />
        <text x="24" y="120" className="bp-svg-code">
          type Stack = &quot;UI&quot; | &quot;API&quot; | &quot;SQL&quot;
        </text>
        <text x="24" y="140" className="bp-svg-code is-accent">
          mode: &quot;desktop-first · responsive&quot;
        </text>
      </svg>
    </div>
  );
}

const BLUEPRINT_CSS = `
.bp-about {
  --bp-bg: #f6f4f0;
  --bp-paper: #fbf9f5;
  --bp-surface: #efe9df;
  --bp-ink: #171412;
  --bp-accent: #ff4829;
  --bp-muted: #77716e;
  --bp-soft: rgb(255 72 41 / 0.11);
  --bp-line: rgb(23 20 18 / 0.13);
  --bp-line2: rgb(23 20 18 / 0.34);
  --bp-gutter: 16px;
  --bp-gap: clamp(24px, 4vw, 68px);
  --bp-w: min(100cqw - 2 * var(--bp-gutter), 1440px);
  --bp-fs: clamp(27px, 2.95vw, 48px);
  --mx: 0;
  --my: 0;

  position: relative;
  width: 100%;
  container-type: inline-size;
  background: var(--bp-bg);
  color: var(--bp-ink);
  font-family: var(--font-figtree), ui-sans-serif, system-ui, sans-serif;
  border-top: 1px solid var(--bp-line);
  overflow: clip;
}

@media (min-width: 640px) {
  .bp-about {
    --bp-gutter: 24px;
  }
}

@media (min-width: 1024px) {
  .bp-about {
    --bp-gutter: 40px;
  }
}

.bp-wrap {
  position: relative;
  width: var(--bp-w);
  margin-inline: auto;
  padding-block: clamp(48px, 8vh, 96px);
}

/* Desktop vertical guide dividing the 34/66 drafting column */
.bp-guide {
  display: none;
}

@media (min-width: 960px) {
  .bp-guide {
    display: block;
    position: absolute;
    top: 0;
    bottom: 0;
    left: calc((100% - var(--bp-gap)) * 0.34 + var(--bp-gap) / 2);
    width: 1px;
    background: var(--bp-line);
    pointer-events: none;
  }
}

.bp-topbar {
  position: relative;
  z-index: 4;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px 16px;
  padding-bottom: clamp(24px, 4vh, 44px);
  margin-bottom: clamp(28px, 4.5vh, 52px);
  border-bottom: 1px solid var(--bp-line);
  font-family: var(--font-ibm-plex-mono), ui-monospace, monospace;
  font-size: 11px;
  font-weight: 500;
  letter-spacing: 0.16em;
  text-transform: uppercase;
}

.bp-eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: var(--bp-ink);
}

.bp-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--bp-accent);
}

.bp-badge-muted {
  color: var(--bp-muted);
}

.bp-replay {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  height: 32px;
  padding-inline: 14px;
  border: 1px solid var(--bp-line2);
  border-radius: 999px;
  background: var(--bp-paper);
  color: var(--bp-ink);
  font-family: var(--font-ibm-plex-mono), ui-monospace, monospace;
  font-size: 11px;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  cursor: pointer;
  transition: background-color 0.25s ease, color 0.25s ease, border-color 0.25s ease;
}

@media (hover: hover) {
  .bp-replay:hover {
    background: var(--bp-ink);
    border-color: var(--bp-ink);
    color: var(--bp-bg);
  }
}

.bp-replay:focus-visible {
  outline: 2px solid var(--bp-accent);
  outline-offset: 3px;
}

/* Desktop-first 34/66 composition */
.bp-cols {
  display: grid;
  grid-template-columns: minmax(0, 34fr) minmax(0, 66fr);
  column-gap: var(--bp-gap);
  align-items: start;
}

.bp-boardwrap {
  grid-column: 1;
  grid-row: 1;
  container-type: inline-size;
  position: relative;
}

.bp-copy {
  grid-column: 2;
  grid-row: 1;
  display: flex;
  flex-direction: column;
  gap: clamp(24px, 4vh, 44px);
  min-width: 0;
}

.bp-stmt {
  display: flex;
  flex-direction: column;
  gap: clamp(16px, 2.8vh, 28px);
}

.bp-h {
  position: relative;
  font-family: var(--font-figtree), ui-sans-serif, system-ui, sans-serif;
  font-weight: 400;
  font-size: var(--bp-fs);
  line-height: 1.08;
  letter-spacing: -0.025em;
  color: var(--bp-ink);
}

.bp-p2 {
  font-size: clamp(21px, 2.15vw, 34px);
  font-weight: 300;
  line-height: 1.2;
  letter-spacing: -0.02em;
  color: var(--bp-ink);
}

.bp-w {
  display: inline;
}

.bp-box {
  border: 1.5px solid var(--bp-accent);
  background: var(--bp-paper);
  border-radius: 0.14em;
  padding: 0 0.14em;
  -webkit-box-decoration-break: clone;
  box-decoration-break: clone;
}

.bp-slot {
  position: relative;
  display: inline-block;
  vertical-align: -0.14em;
  height: 0.92em;
  margin: 0 0.08em;
}

.bp-slot[data-slot="star"] {
  width: 1.06em;
}
.bp-slot[data-slot="links"] {
  width: 1.32em;
}
.bp-slot[data-slot="eye"] {
  width: 1.72em;
}
.bp-slot[data-slot="code"] {
  width: 1.24em;
}

.bp-ghost {
  position: absolute;
  inset: 0;
  border: 1.5px dashed var(--bp-line2);
  border-radius: 0.12em;
  opacity: 0;
}

.bp-slot .bp-obj,
.bp-slot .bp-sel,
.bp-ico {
  position: absolute;
  inset: 0;
  display: block;
}

.bp-ico {
  color: var(--bp-ink);
}

.bp-ico svg {
  width: 100%;
  height: 100%;
  display: block;
  overflow: visible;
}

.bp-pupil {
  transition: transform 0.25s cubic-bezier(0.2, 0.7, 0.2, 1);
}

/* Interactive board objects */
.bp-obj {
  position: relative;
}

.bp-sel {
  position: relative;
  display: block;
  outline: 1px solid transparent;
  outline-offset: 5px;
  transition: outline-color 0.2s ease;
}

.bp-sel[data-on="1"] {
  outline-color: var(--bp-accent);
}

.bp-sel[data-dragging] {
  cursor: grabbing;
  z-index: 6;
}

.bp-par {
  transform: translate3d(
    calc(var(--mx) * var(--d, 0) * 1px),
    calc(var(--my) * var(--d, 0) * 1px),
    0
  );
  transition: transform 0.6s cubic-bezier(0.2, 0.7, 0.2, 1);
}

.bp-tag {
  position: absolute;
  left: -4px;
  bottom: calc(100% + 8px);
  z-index: 7;
  font: 500 10px/1 var(--font-ibm-plex-mono), ui-monospace, monospace;
  letter-spacing: 0.04em;
  background: var(--bp-ink);
  color: var(--bp-bg);
  padding: 4px 7px;
  border-radius: 2px;
  white-space: nowrap;
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.2s ease;
}

.bp-sel[data-on="1"] > .bp-tag {
  opacity: 1;
}

@media (hover: hover) and (pointer: fine) {
  .bp-sel[data-drag] {
    cursor: grab;
  }
  .bp-sel:hover {
    outline-color: var(--bp-accent);
  }
  .bp-sel:hover > .bp-tag {
    opacity: 1;
  }
}

/* Blueprint drafting canvas (container-query units so it scales cleanly) */
.bp-board {
  position: relative;
  height: 128cqw;
}

.bp-board .bp-obj {
  position: absolute;
}

.bp-gridpanel {
  left: 0;
  top: 7cqw;
  width: 100cqw;
  height: 92cqw;
}

.bp-grid {
  position: absolute;
  inset: 0;
  border: 1px solid var(--bp-line2);
  border-radius: 6px;
  background-color: var(--bp-paper);
  background-image:
    linear-gradient(var(--bp-line) 1px, transparent 1px),
    linear-gradient(90deg, var(--bp-line) 1px, transparent 1px);
  background-size: 8.333cqw 8.333cqw;
  background-position: -1px -1px;
  overflow: hidden;
  transition: background-size 0.45s cubic-bezier(0.2, 0.7, 0.2, 1);
}

.bp-board[data-paper="dots"] .bp-grid {
  background-image: radial-gradient(
    circle,
    var(--bp-line2) 1.2px,
    transparent 1.5px
  );
  background-size: 4.1667cqw 4.1667cqw;
  background-position: 0 0;
}

.bp-cell {
  position: absolute;
  left: 0;
  top: 0;
  background: var(--bp-soft);
  opacity: 0;
  transition: opacity 0.2s ease, transform 0.12s linear;
  pointer-events: none;
}

.bp-note {
  left: 8cqw;
  top: 0;
  width: 68cqw;
  z-index: 4;
}

.bp-notecard {
  display: flex;
  flex-direction: column;
  gap: 2.6cqw;
  padding: 3.2cqw 3.6cqw 3.8cqw;
  background: var(--bp-paper);
  border: 1px solid var(--bp-line2);
  border-radius: 4px;
  box-shadow: 1.6cqw 1.6cqw 0 var(--bp-surface);
  font-family: var(--font-ibm-plex-mono), ui-monospace, monospace;
  font-size: clamp(10px, 2.7cqw, 12px);
  line-height: 1.45;
  letter-spacing: 0.03em;
  text-transform: uppercase;
}

.bp-notecard em {
  font-style: normal;
  border: 1px solid var(--bp-accent);
  color: var(--bp-accent);
  border-radius: 3px;
  padding: 0 4px;
}

.bp-bars {
  display: flex;
  gap: 1.6cqw;
  align-items: center;
}

.bp-bar-item {
  flex: 1;
  height: 2.8cqw;
  border: 1px solid var(--bp-line2);
  background: var(--bp-surface);
  overflow: hidden;
}

.bp-bar-fill {
  display: block;
  height: 100%;
}

.bp-bars b {
  width: 3cqw;
  height: 3cqw;
  border-radius: 50%;
  background: var(--bp-accent);
  margin-left: 1cqw;
}

.bp-archwin {
  left: 16cqw;
  top: 47cqw;
  width: 82cqw;
  z-index: 5;
}

.bp-win {
  border: 1px solid var(--bp-ink);
  border-radius: 6px;
  background: var(--bp-paper);
  padding: 2cqw;
  box-shadow: 2cqw 2cqw 0 var(--bp-surface);
}

.bp-winbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: 1.5cqw;
  margin-bottom: 1.5cqw;
  border-bottom: 1px solid var(--bp-line);
}

.bp-win-dots {
  display: inline-flex;
  gap: 1cqw;
}

.bp-win-dots i {
  display: block;
  width: 1.8cqw;
  height: 1.8cqw;
  border-radius: 50%;
  border: 1px solid var(--bp-ink);
}

.bp-win-dots i.is-accent {
  background: var(--bp-accent);
  border-color: var(--bp-accent);
}

.bp-win-title {
  font-family: var(--font-ibm-plex-mono), ui-monospace, monospace;
  font-size: clamp(9px, 2.3cqw, 11px);
  color: var(--bp-muted);
}

.bp-arch-svg {
  width: 100%;
  height: auto;
  display: block;
}

.bp-svg-label {
  font-family: var(--font-ibm-plex-mono), ui-monospace, monospace;
  font-size: 11px;
  font-weight: 600;
  fill: #171412;
  letter-spacing: 0.08em;
}

.bp-svg-label.is-light {
  fill: #f6f4f0;
}

.bp-svg-sub {
  font-family: var(--font-figtree), sans-serif;
  font-size: 10px;
  fill: #77716e;
}

.bp-svg-sub.is-light {
  fill: #fbf9f5;
}

.bp-svg-code {
  font-family: var(--font-ibm-plex-mono), ui-monospace, monospace;
  font-size: 10.5px;
  fill: #171412;
}

.bp-svg-code.is-accent {
  fill: #ff4829;
}

.bp-wire {
  left: 98cqw;
  top: 63cqw;
  width: calc(2cqw + var(--bp-gap) / 2);
  height: 1px;
  z-index: 2;
  background: var(--bp-line2);
}

.bp-wire i {
  position: absolute;
  right: -4px;
  top: -4px;
  width: 9px;
  height: 9px;
  border: 1px solid var(--bp-ink);
  background: var(--bp-accent);
}

.bp-globe {
  left: 6cqw;
  top: 94cqw;
  width: 30cqw;
  aspect-ratio: 1;
  z-index: 3;
}

.bp-globe-svg {
  width: 100%;
  height: 100%;
  display: block;
  overflow: visible;
}

/* Footer row inside About copy column */
.bp-foot {
  display: grid;
  grid-template-columns: minmax(0, 1.1fr) minmax(0, 0.9fr);
  gap: clamp(18px, 2.5vw, 32px);
  align-items: start;
  padding-top: clamp(8px, 1.5vh, 16px);
}

.bp-ess-wrap {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.bp-toggle {
  display: inline-flex;
  align-items: stretch;
  height: 32px;
  border: 1px solid var(--bp-ink);
  border-radius: 4px;
  overflow: hidden;
  background: var(--bp-paper);
  cursor: pointer;
}

.bp-toggle > span {
  display: grid;
  place-items: center;
  width: 44px;
  transition: background-color 0.25s ease, color 0.25s ease;
}

.bp-tg-a {
  background: var(--bp-ink);
  color: var(--bp-bg);
}

.bp-tg-a svg {
  width: 16px;
  height: 16px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.4;
}

.bp-tg-b {
  background-image: radial-gradient(circle, var(--bp-ink) 1px, transparent 1.3px);
  background-size: 6px 6px;
  background-position: center;
}

.bp-toggle[aria-pressed="true"] .bp-tg-a {
  background: transparent;
  color: var(--bp-ink);
}

.bp-toggle[aria-pressed="true"] .bp-tg-b {
  background-color: var(--bp-accent);
  background-image: radial-gradient(circle, var(--bp-bg) 1px, transparent 1.3px);
}

.bp-ess {
  position: relative;
  border: 1px solid var(--bp-line2);
  border-radius: 6px;
  background: var(--bp-paper);
  padding: 16px 18px 18px;
}

.bp-ess-h {
  display: flex;
  align-items: center;
  gap: 7px;
  font-family: var(--font-ibm-plex-mono), ui-monospace, monospace;
  font-weight: 500;
  font-size: 11px;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--bp-ink);
  margin-bottom: 10px;
}

.bp-ess-h svg {
  width: 13px;
  height: 13px;
  color: var(--bp-accent);
}

.bp-ess-p {
  font-size: 14px;
  line-height: 1.55;
  color: var(--bp-muted);
}

.bp-ess-x {
  position: absolute;
  right: 8px;
  top: 8px;
  width: 7px;
  height: 7px;
  border: 1px solid var(--bp-accent);
}

.bp-pillars {
  display: flex;
  flex-direction: column;
  border-top: 1px solid var(--bp-line2);
}

.bp-pillar-row {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
  padding-block: 13px;
  border-bottom: 1px solid var(--bp-line);
}

.bp-pillar-left {
  display: inline-flex;
  align-items: baseline;
  gap: 10px;
}

.bp-pillar-idx {
  font-family: var(--font-ibm-plex-mono), ui-monospace, monospace;
  font-size: 11px;
  color: var(--bp-accent);
}

.bp-pillar-title {
  font-size: 15px;
  font-weight: 600;
  color: var(--bp-ink);
}

.bp-pillar-detail {
  font-family: var(--font-ibm-plex-mono), ui-monospace, monospace;
  font-size: 11px;
  color: var(--bp-muted);
  text-align: right;
}

/* GSAP Agent Cursors */
.bp-hands {
  position: absolute;
  inset: 0;
  z-index: 30;
  pointer-events: none;
  overflow: hidden;
}

.bp-hand {
  position: absolute;
  left: 0;
  top: 0;
  transform: translate(-240px, -240px);
  opacity: 0;
}

.bp-hg {
  position: relative;
  transform-origin: 2px 2px;
}

.bp-gl {
  position: absolute;
  left: 0;
  top: 0;
  display: none;
  overflow: visible;
}

.bp-hand[data-tool="arrow"] .bp-gl-arrow {
  display: block;
}
.bp-hand[data-tool="text"] .bp-gl-text {
  display: block;
  left: -7px;
  top: -12px;
}
.bp-hand[data-tool="cross"] .bp-gl-cross {
  display: block;
  left: -12px;
  top: -12px;
}
.bp-hand[data-tool="grab"] .bp-gl-grab {
  display: block;
  left: -12px;
  top: -12px;
}

.bp-name {
  position: absolute;
  left: 15px;
  top: 19px;
  background: var(--c);
  color: #f6f4f0;
  font: 500 11px/1 var(--font-ibm-plex-mono), ui-monospace, monospace;
  padding: 4px 7px;
  border-radius: 2px;
  white-space: nowrap;
  box-shadow: 0 0 0 1px rgb(246 244 240 / 0.8);
}

.bp-key {
  position: absolute;
  left: 16px;
  top: -24px;
  background: var(--bp-paper);
  color: var(--bp-ink);
  border: 1px solid var(--bp-ink);
  font: 500 11px/1 var(--font-ibm-plex-mono), ui-monospace, monospace;
  padding: 3px 5px;
  border-radius: 2px;
  opacity: 0;
  white-space: nowrap;
}

.bp-frm {
  position: absolute;
  left: 0;
  top: 0;
  border: 1px solid var(--c);
  opacity: 0;
  pointer-events: none;
}

.bp-frm b {
  position: absolute;
  left: -1px;
  top: calc(100% + 5px);
  background: var(--c);
  color: #f6f4f0;
  font: 500 10px/1 var(--font-ibm-plex-mono), ui-monospace, monospace;
  padding: 3px 5px;
  white-space: nowrap;
}

.bp-pending .bp-copy,
.bp-pending .bp-board {
  visibility: hidden;
}

/* Mobile & Tablet Adaptation (< 960px) */
@media (max-width: 959px) {
  .bp-cols {
    grid-template-columns: minmax(0, 1fr);
    row-gap: 36px;
  }

  .bp-copy {
    grid-column: 1;
    grid-row: 1;
  }

  .bp-boardwrap {
    grid-column: 1;
    grid-row: 2;
    max-width: 460px;
    width: 100%;
    margin-inline: auto;
  }

  .bp-wire {
    display: none;
  }

  .bp-foot {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (max-width: 480px) {
  .bp-badge-muted {
    display: none;
  }
  .bp-pillar-row {
    flex-direction: column;
    gap: 4px;
  }
  .bp-pillar-detail {
    text-align: left;
  }
}

@media (prefers-reduced-motion: reduce) {
  .bp-par,
  .bp-pupil,
  .bp-grid,
  .bp-cell {
    transition: none;
    transform: none;
  }
}
`;

export function BlueprintAbout({ data }: { data: BlueprintAboutData }) {
  const sectionRef = React.useRef<HTMLElement | null>(null);
  const tlRef = React.useRef<gsap.core.Timeline | null>(null);
  const hasAutoPlayedRef = React.useRef(false);

  const [run, setRun] = React.useState(0);
  const [phase, setPhase] = React.useState<"idle" | "intro" | "done">("idle");
  const [dots, setDots] = React.useState(false);

  // Trigger the assembly once when Section 2 scrolls into view
  React.useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const io = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting || hasAutoPlayedRef.current) return;
        hasAutoPlayedRef.current = true;
        setRun((r) => r + 1);
        io.disconnect();
      },
      { threshold: 0.22 }
    );

    io.observe(section);
    return () => io.disconnect();
  }, []);

  // GSAP multi-cursor assembly choreography
  useIso(() => {
    const section = sectionRef.current;
    if (!section || !run) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let dead = false;
    let ctx: gsap.Context | null = null;

    section.classList.add("bp-pending");
    for (const el of Array.from(
      section.querySelectorAll("[data-drag]")
    ) as HTMLElement[]) {
      el.style.translate = "";
      delete el.dataset.off;
    }

    const finish = () => {
      if (dead) return;
      ctx?.revert();
      tlRef.current = null;
      section.removeAttribute("data-phase");
      setPhase("done");
    };

    const start = () => {
      if (dead) return;
      ctx = gsap.context(() => {
        const tl = buildSectionIntro(section);
        tl.eventCallback("onComplete", finish);
        tlRef.current = tl;
      }, section);
      section.classList.remove("bp-pending");
      section.setAttribute("data-phase", "intro");
      setPhase("intro");
      tlRef.current?.play();
    };

    const rafId = window.requestAnimationFrame(start);

    const onResize = () => tlRef.current?.progress(1);
    window.addEventListener("resize", onResize);

    return () => {
      dead = true;
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onResize);
      tlRef.current?.kill();
      tlRef.current = null;
      ctx?.revert();
      section.classList.remove("bp-pending");
      section.removeAttribute("data-phase");
    };
  }, [run]);

  // Pointer parallax, grid cell highlight, eye pupil tracking, dragging, and globe rotation
  React.useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fine = window.matchMedia("(pointer: fine)").matches;
    const grid = section.querySelector(".bp-grid") as HTMLElement | null;
    const cell = section.querySelector(".bp-cell") as HTMLElement | null;
    const pupils = Array.from(
      section.querySelectorAll(".bp-pupil")
    ) as SVGGElement[];
    const mers = Array.from(
      section.querySelectorAll(".bp-mer")
    ) as SVGEllipseElement[];

    let raf = 0;
    let px = -1e4;
    let py = -1e4;
    let mx = 0;

    const paint = () => {
      raf = 0;
      const r = section.getBoundingClientRect();
      mx = Math.max(-1, Math.min(1, ((px - r.left) / r.width) * 2 - 1));
      const my = Math.max(
        -1,
        Math.min(1, ((py - r.top) / Math.max(1, r.height)) * 2 - 1)
      );

      if (!reduce) {
        section.style.setProperty("--mx", mx.toFixed(3));
        section.style.setProperty("--my", my.toFixed(3));
      }

      if (grid && cell) {
        const g = grid.getBoundingClientRect();
        const size = g.width / 12;
        const c = snapCell(
          px - g.left,
          py - g.top,
          size,
          12,
          Math.round(g.height / size)
        );
        if (c) {
          cell.style.width = `${size}px`;
          cell.style.height = `${size}px`;
          cell.style.transform = `translate(${c.x}px, ${c.y}px)`;
          cell.style.opacity = "1";
        } else {
          cell.style.opacity = "0";
        }
      }

      for (const p of pupils) {
        const svg = p.ownerSVGElement;
        if (!svg) continue;
        const b = svg.getBoundingClientRect();
        const dx = px - (b.left + b.width / 2);
        const dy = py - (b.top + b.height / 2);
        const d = Math.hypot(dx, dy) || 1;
        const k = reduce ? 0 : Math.min(1, d / 240);
        p.setAttribute(
          "transform",
          `translate(${((dx / d) * 9 * k).toFixed(2)} ${((dy / d) * 4 * k).toFixed(2)})`
        );
      }
    };

    const onMove = (e: PointerEvent) => {
      px = e.clientX;
      py = e.clientY;
      if (!raf) raf = requestAnimationFrame(paint);
    };

    const onLeave = () => {
      if (cell) cell.style.opacity = "0";
    };

    let drag: {
      el: HTMLElement;
      sx: number;
      sy: number;
      ox: number;
      oy: number;
    } | null = null;

    const onDown = (e: PointerEvent) => {
      if (!fine || e.button !== 0 || section.getAttribute("data-phase") === "intro") {
        return;
      }
      const el = (e.target as Element).closest("[data-drag]") as HTMLElement | null;
      if (!el) return;
      e.preventDefault();
      const [ox, oy] = (el.dataset.off || "0,0").split(",").map(Number);
      drag = { el, sx: e.clientX, sy: e.clientY, ox, oy };
      el.setPointerCapture(e.pointerId);
      el.setAttribute("data-dragging", "");
    };

    const onDrag = (e: PointerEvent) => {
      if (!drag) return;
      const x = Math.round(drag.ox + e.clientX - drag.sx);
      const y = Math.round(drag.oy + e.clientY - drag.sy);
      drag.el.style.translate = `${x}px ${y}px`;
      drag.el.dataset.off = `${x},${y}`;
    };

    const onUp = () => {
      if (!drag) return;
      drag.el.removeAttribute("data-dragging");
      drag = null;
    };

    const onDbl = (e: MouseEvent) => {
      const el = (e.target as Element).closest("[data-drag]") as HTMLElement | null;
      if (!el) return;
      el.style.translate = "";
      delete el.dataset.off;
    };

    let spin = 0;
    let a = 0.35;
    let last = 0;
    let onScreen = false;

    const turn = (t: number) => {
      spin = 0;
      const dt = last ? Math.min(0.05, (t - last) / 1000) : 0;
      last = t;
      a += dt * (0.45 + mx * 0.9);
      const rx = meridians(a, 46, mers.length);
      mers.forEach((m, i) => m.setAttribute("rx", rx[i].toFixed(2)));
      if (onScreen && !reduce) spin = requestAnimationFrame(turn);
      else last = 0;
    };

    const io = new IntersectionObserver((entries) => {
      onScreen = Boolean(entries[0]?.isIntersecting);
      if (onScreen && !spin && !reduce) spin = requestAnimationFrame(turn);
    });
    io.observe(section);

    section.addEventListener("pointermove", onMove);
    section.addEventListener("pointerleave", onLeave);
    section.addEventListener("pointerdown", onDown);
    section.addEventListener("pointermove", onDrag);
    section.addEventListener("pointerup", onUp);
    section.addEventListener("pointercancel", onUp);
    section.addEventListener("dblclick", onDbl);

    return () => {
      cancelAnimationFrame(raf);
      cancelAnimationFrame(spin);
      io.disconnect();
      section.removeEventListener("pointermove", onMove);
      section.removeEventListener("pointerleave", onLeave);
      section.removeEventListener("pointerdown", onDown);
      section.removeEventListener("pointermove", onDrag);
      section.removeEventListener("pointerup", onUp);
      section.removeEventListener("pointercancel", onUp);
      section.removeEventListener("dblclick", onDbl);
    };
  }, []);

  const handleReplay = () => {
    if (phase === "intro" && tlRef.current) {
      tlRef.current.progress(1);
      return;
    }
    hasAutoPlayedRef.current = true;
    setRun((r) => r + 1);
  };

  return (
    <section
      ref={sectionRef}
      id="section-2"
      aria-labelledby="section-2-heading"
      className="bp-about scroll-mt-20"
    >
      <style>{BLUEPRINT_CSS}</style>

      <div className="bp-wrap">
        <i className="bp-guide" aria-hidden="true" />

        <div className="bp-topbar">
          <span className="bp-eyebrow">
            <span className="bp-dot" aria-hidden="true" />
            {data.eyebrow ? data.eyebrow : data.badge}
          </span>

          <button
            type="button"
            className="bp-replay"
            onClick={handleReplay}
            aria-label={
              phase === "intro"
                ? "Skip About blueprint animation"
                : "Replay About blueprint animation"
            }
          >
            {phase === "intro" ? "Skip build" : "Replay build"}
          </button>

          {data.eyebrow ? (
            <span className="bp-badge-muted">{data.badge}</span>
          ) : null}
        </div>

        <div className="bp-cols">
          <div className="bp-boardwrap">
            <div
              className="bp-board"
              data-paper={dots ? "dots" : "grid"}
              aria-hidden="true"
            >
              <div className="bp-obj bp-gridpanel">
                <div className="bp-grid">
                  <i className="bp-cell" />
                </div>
              </div>

              <BlueprintObj className="bp-note" label="stack.md" depth={4}>
                <div className="bp-notecard">
                  <StackLayerMeter bars={data.noteBars} />
                  <span>{data.noteTitle}</span>
                  <span>
                    &mdash; a <em>{data.noteTag}</em> practice.
                  </span>
                </div>
              </BlueprintObj>

              <BlueprintObj
                className="bp-archwin"
                label="architecture.flow"
                depth={8}
              >
                <SystemArchitectureWindow />
              </BlueprintObj>

              <div className="bp-obj bp-wire">
                <i />
              </div>

              <div className="bp-obj bp-globe">
                <div className="bp-par" style={{ "--d": 5 } as CSSVars}>
                  <BlueprintGlobe />
                </div>
              </div>
            </div>
          </div>

          <div className="bp-copy">
            <div className="bp-stmt">
              <h2 id="section-2-heading" className="bp-h bp-p1">
                <StatementTokens tokens={data.lead} />
              </h2>
              <p className="bp-p2">
                <StatementTokens tokens={data.body} />
              </p>
            </div>

            <div className="bp-foot">
              <div className="bp-ess-wrap">
                <BlueprintObj
                  className="bp-toggle-obj w-fit"
                  label="paper.toggle"
                  drag={false}
                >
                  <button
                    type="button"
                    className="bp-toggle"
                    aria-pressed={dots}
                    onClick={() => setDots((d) => !d)}
                    aria-label="Toggle blueprint background between grid and dot paper"
                  >
                    <span className="bp-tg-a">
                      <svg viewBox="0 0 24 24" aria-hidden="true">
                        <circle cx="12" cy="12" r="9" />
                        <ellipse cx="12" cy="12" rx="4" ry="9" />
                        <path d="M3 12h18M5 7.5h14M5 16.5h14" />
                      </svg>
                    </span>
                    <span className="bp-tg-b" aria-hidden="true" />
                  </button>
                </BlueprintObj>

                <div className="bp-obj bp-ess">
                  <p className="bp-ess-h">
                    {data.essentiallyTitle}
                    <svg viewBox="0 0 16 16" aria-hidden="true">
                      <path
                        d="M8 1.5a2.6 2.6 0 0 1 0 5.2 2.6 2.6 0 0 1 0-5.2zM8 9.3a2.6 2.6 0 0 1 0 5.2 2.6 2.6 0 0 1 0-5.2zM1.5 8a2.6 2.6 0 0 1 5.2 0 2.6 2.6 0 0 1-5.2 0zM9.3 8a2.6 2.6 0 0 1 5.2 0 2.6 2.6 0 0 1-5.2 0z"
                        fill="currentColor"
                      />
                    </svg>
                  </p>
                  <p className="bp-ess-p">{data.essentially}</p>
                  <i className="bp-ess-x" aria-hidden="true" />
                </div>
              </div>

              <ul className="bp-pillars" aria-label="Core engineering focus">
                {data.pillars.map((pillar) => (
                  <li key={pillar.index} className="bp-pillar-row">
                    <span className="bp-pillar-left">
                      <span className="bp-pillar-idx">{pillar.index}</span>
                      <span className="bp-pillar-title">{pillar.title}</span>
                    </span>
                    <span className="bp-pillar-detail">{pillar.detail}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>

      <BlueprintHands agents={data.agents} />
    </section>
  );
}
