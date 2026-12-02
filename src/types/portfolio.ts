export type SectionOrder = 1 | 2 | 3 | 4 | 5 | 6 | 7;

export type SectionId =
  | "section-1"
  | "section-2"
  | "section-3"
  | "section-4"
  | "section-5"
  | "section-6"
  | "section-7";

export interface SectionDefinition {
  id: SectionId;
  order: SectionOrder;
  label: string;
  href: `#${SectionId}`;
  enabled: boolean;
}

export interface SiteConfig {
  name: string;
  title: string;
  description: string;
  locale: string;
  copyrightYear: number;
}
