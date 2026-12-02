import ScrollMorphHero from "@/components/ui/scroll-morph-hero";
import { section6Cards, section6Meta } from "@/data/section6";

export function Section6() {
  return (
    <ScrollMorphHero
      id="section-6"
      cards={section6Cards}
      eyebrow={section6Meta.eyebrow}
      introTitle={section6Meta.introTitle}
      introHint={section6Meta.introHint}
      arcTitle={section6Meta.arcTitle}
      arcSubtitle={section6Meta.arcSubtitle}
    />
  );
}
