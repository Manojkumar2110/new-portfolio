export type BlueprintSlot = "star" | "links" | "eye" | "code";

export type BlueprintToken = string | { slot: BlueprintSlot } | { box: string };

export interface BlueprintAgent {
  name: string;
  color: string;
}

export interface BlueprintPillar {
  index: string;
  title: string;
  detail: string;
}

export interface BlueprintLayerBar {
  label: string;
  fillPercent: number;
}

export interface BlueprintAboutData {
  eyebrow?: string;
  badge: string;
  lead: BlueprintToken[];
  body: BlueprintToken[];
  essentiallyTitle: string;
  essentially: string;
  noteTitle: string;
  noteTag: string;
  noteBars: BlueprintLayerBar[];
  pillars: BlueprintPillar[];
  agents: BlueprintAgent[];
}

export const section2Data: BlueprintAboutData = {
  eyebrow: "",
  badge: "System Blueprint · Interactive",
  lead: [
    "I engineer",
    { slot: "star" },
    "full-stack systems that turn",
    { box: "complex workflows" },
    "into reliable products.",
    { slot: "links" },
  ],
  body: [
    "From resilient APIs and data models to",
    { slot: "eye" },
    "responsive interfaces, my work",
    { slot: "code" },
    "bridges backend rigor with crisp UI.",
  ],
  essentiallyTitle: "Essentially",
  essentially:
    "I build end-to-end web applications with Next.js, TypeScript, and modern backends—prioritizing clean architecture, predictable state, and effortless usability across desktop and mobile.",
  noteTitle: "From database schema to pixel-crisp UI — built to ship",
  noteTag: "full-stack",
  noteBars: [
    { label: "UI", fillPercent: 86 },
    { label: "API", fillPercent: 72 },
    { label: "DB", fillPercent: 64 },
    { label: "UX", fillPercent: 90 },
  ],
  pillars: [
    {
      index: "01",
      title: "Frontend",
      detail: "Next.js · React · Tailwind CSS",
    },
    {
      index: "02",
      title: "Backend",
      detail: "Node.js · REST & GraphQL · SQL",
    },
    {
      index: "03",
      title: "Engineering",
      detail: "TypeScript · Perf · Responsive",
    },
  ],
  agents: [
    { name: "Architect", color: "#ff4829" },
    { name: "Builder", color: "#171412" },
    { name: "Reviewer", color: "#77716e" },
  ],
};
