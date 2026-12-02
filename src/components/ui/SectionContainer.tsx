import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { SectionId } from "@/types/portfolio";

interface SectionContainerProps {
  id: SectionId;
  ariaLabelledBy?: string;
  className?: string;
  innerClassName?: string;
  children: ReactNode;
}

/**
 * Desktop-first, mobile-responsive section wrapper providing uniform container
 * width, sticky-header scroll offset, and responsive vertical/horizontal rhythm.
 */
export function SectionContainer({
  id,
  ariaLabelledBy,
  className,
  innerClassName,
  children,
}: SectionContainerProps) {
  return (
    <section
      id={id}
      aria-labelledby={ariaLabelledBy}
      className={cn("scroll-mt-20", className)}
    >
      <div
        className={cn(
          "mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-10 lg:py-28",
          innerClassName
        )}
      >
        {children}
      </div>
    </section>
  );
}
