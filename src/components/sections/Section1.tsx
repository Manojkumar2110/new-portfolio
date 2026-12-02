import Elias from "@/components/ui/elias-author-hero";
import { section1Data } from "@/data/section1";

export function Section1() {
  return (
    <div id="section-1">
      <Elias {...section1Data} />
    </div>
  );
}
