import type { EliasProps } from "@/components/ui/elias-author-hero";

/**
 * Props for Section 1 (<Elias />) customized for Manoj Kumar (Full-Stack Developer).
 * Update navLinks labels/hrefs as Sections 2-7 are finalized, and set real social profile URLs.
 */
export const section1Data: EliasProps = {
  brand: {
    name: "MANOJ",
    href: "#top",
  },
  navStatus: {
    label: "Full-Stack Dev",
    detail: "Available for work",
  },
  navLinks: {
    left: [
      { label: "About", href: "#section-2" },
      { label: "Stack", href: "#section-3" },
      { label: "Projects", href: "#section-4" },
    ],
    right: [
      { label: "Folio", href: "#section-5" },
      { label: "Craft", href: "#section-6" },
    ],
  },
  navCta: {
    label: "Contact",
    href: "#section-7",
  },
  name: {
    first: "Manoj",
    last: "Developer",
  },
  portrait: {
    src: "/images/portrait.png",
    alt: "Manoj Kumar portrait",
    width: 491,
    height: 549,
  },
  intro: {
    roles: ["Full-Stack", "Developer"],
    headline: ["Building fast,", "resilient web", "experiences."],
    description:
      "Crafting scalable backend systems and crisp, responsive interfaces with Next.js, TypeScript, and Tailwind CSS.",
  },
  books: [
    {
      label: "Focus 01",
      title: "Frontend Craft",
      coverLines: ["Frontend", "Studio", "Craft"],
      topics: ["Next.js", "Tailwind"],
      art: "sunrise",
      colors: { cover: "#f8dccb", type: "#171412", spine: "#ff4829" },
      chapter: "Pillar 01",
      chapterTitle: "Crisp UI Systems",
      text: "Desktop-first layouts engineered with modular components and fluid mobile responsiveness.",
    },
    {
      label: "Focus 02",
      title: "Backend Systems",
      coverLines: ["Backend", "Systems"],
      topics: ["APIs", "Scale"],
      art: "lamp",
      colors: { cover: "#d3e3d2", type: "#171412", spine: "#ff4829" },
      chapter: "Pillar 02",
      chapterTitle: "Clean Backends",
      text: "Type-safe endpoints, structured data flows, and reliable server rendering built for speed.",
    },
    {
      label: "Focus 03",
      title: "Type-Safe Code",
      coverLines: ["Strict", "Typed", "Delivery"],
      topics: ["TypeScript", "React"],
      art: "path",
      colors: { cover: "#e2daf0", type: "#171412", spine: "#ff4829" },
      chapter: "Pillar 03",
      chapterTitle: "Strict Schemas",
      text: "End-to-end TypeScript interfaces keeping data models, state, and UI cleanly aligned.",
    },
    {
      label: "Focus 04",
      title: "Web Performance",
      coverLines: ["Core Web", "Vitals"],
      topics: ["Speed", "Motion"],
      art: "days",
      colors: { cover: "#d3e6f1", type: "#171412", spine: "#ff4829" },
      chapter: "Pillar 04",
      chapterTitle: "Speed & Motion",
      text: "Lightweight server shells paired with purposeful motion and accessible semantics.",
    },
  ],
  bookCard: {
    href: "#section-4",
    open: "Open",
    close: "Close and show the next focus card",
    folio: "01",
  },
  letter: {
    eyebrow: "Developer note",
    greeting: "Dear tomorrow,",
    stamp: "Shipped",
    postmark: "Deploy",
    seal: "M",
    sealing: "Scheduled for",
    counter: "Note",
    messages: [
      "Ship full-stack products that stay rock-solid under load and effortless on any screen.",
      "Write clean, maintainable code today so every feature tomorrow ships even faster.",
    ],
  },
  socialLinks: [
    { label: "GitHub", href: "https://github.com/Manojkumar2110" },
    { label: "LinkedIn", href: "https://linkedin.com/in/97-manojkumar" },
  ],
};
