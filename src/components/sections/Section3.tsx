import { DishOrbitCarousel } from "@/components/ui/dish-orbit-carousel";
import { section3Stack } from "@/data/section3";

export function Section3() {
  return (
    <DishOrbitCarousel
      id="section-3"
      dishes={section3Stack}
      loop={false}
      sectionTag=""
      ariaLabel="Core engineering tech stack carousel"
      tabs={["Overview", "Ecosystem"]}
      primaryActionLabel="Deep dive"
      secondaryActionLabel="View tools"
      reactionLabel="endorsements"
      indexLabel="Jump to stack"
      drawerLabels={{
        section1: "Core Focus",
        section2: "How I Apply It",
        section3: "Key Capabilities",
        footerCta: "Start a project →",
      }}
    />
  );
}
