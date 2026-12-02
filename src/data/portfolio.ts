import type { SectionDefinition } from "@/types/portfolio";
import { PORTFOLIO_SECTIONS } from "@/config/sections";

export interface PortfolioSectionRegistry {
  sections: readonly SectionDefinition[];
}

export const portfolioRegistry: PortfolioSectionRegistry = {
  sections: PORTFOLIO_SECTIONS,
};
