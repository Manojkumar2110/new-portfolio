import type { SectionDefinition } from "@/types/portfolio";

/**
 * Central registry for the 7 planned portfolio sections.
 * Labels and anchors will be updated cleanly as each section prompt is implemented.
 */
export const PORTFOLIO_SECTIONS: readonly SectionDefinition[] = [
  { id: "section-1", order: 1, label: "Section 1", href: "#section-1", enabled: true },
  { id: "section-2", order: 2, label: "About", href: "#section-2", enabled: true },
  { id: "section-3", order: 3, label: "Stack", href: "#section-3", enabled: true },
  { id: "section-4", order: 4, label: "Projects", href: "#section-4", enabled: true },
  { id: "section-5", order: 5, label: "Folio", href: "#section-5", enabled: true },
  { id: "section-6", order: 6, label: "Craft", href: "#section-6", enabled: true },
  { id: "section-7", order: 7, label: "Contact", href: "#section-7", enabled: true },
] as const;
