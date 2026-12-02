import { CinematicFooter } from "@/components/ui/motion-footer";
import { PORTFOLIO_SECTIONS } from "@/config/sections";
import { siteConfig } from "@/config/site";
import { section1Data } from "@/data/section1";
import { section7Data } from "@/data/section7";

export function Footer() {
  const sectionLinks = PORTFOLIO_SECTIONS.filter(
    (s) => s.enabled && s.order !== 7
  ).map((s) => ({
    label: s.order === 1 ? "Home" : s.label,
    href: s.order === 1 ? "#top" : s.href,
  }));

  const socialLinks = (section1Data.socialLinks ?? []).map((social) => ({
    label: social.label,
    href: social.href,
    external: true,
  }));

  return (
    <CinematicFooter
      brandMark="MANOJ"
      brandWatermark="MANOJ"
      eyebrow=""
      headline="Let's ship something built to last."
      subheadline="End-to-end TypeScript systems, resilient APIs, and responsive interfaces crafted for clarity and speed."
      primaryHref="#section-7"
      primaryLabel="Start a project"
      email={section7Data.email}
      sectionLinks={sectionLinks}
      socialLinks={socialLinks}
      copyrightName={siteConfig.name}
      copyrightYear={siteConfig.copyrightYear}
      tagline="Full-Stack Developer"
    />
  );
}
