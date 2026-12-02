import type { SectionDefinition } from "@/types/portfolio";
import { SectionContainer } from "@/components/ui/SectionContainer";

interface SectionPlaceholderProps {
  section: SectionDefinition;
}

/**
 * Temporary desktop-first, mobile-responsive placeholder for sections
 * awaiting their dedicated reference prompts.
 */
export function SectionPlaceholder({ section }: SectionPlaceholderProps) {
  const headingId = `${section.id}-heading`;

  return (
    <SectionContainer
      id={section.id}
      ariaLabelledBy={headingId}
      className="border-b border-zinc-200/80 dark:border-zinc-800/80"
    >
      <div className="rounded-2xl border border-dashed border-zinc-300 bg-zinc-50/70 p-6 sm:p-10 lg:p-14 dark:border-zinc-700 dark:bg-zinc-900/40">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-2">
            <span className="inline-flex items-center rounded-full border border-zinc-300 bg-white px-3 py-1 font-mono text-xs font-medium tracking-wide text-zinc-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300">
              SLOT 0{section.order} / 07
            </span>
            <h2
              id={headingId}
              className="text-2xl font-semibold tracking-tight text-zinc-900 sm:text-3xl lg:text-4xl dark:text-zinc-50"
            >
              {section.label}
            </h2>
            <p className="max-w-2xl text-sm leading-relaxed text-zinc-600 sm:text-base dark:text-zinc-400">
              Desktop-first &amp; mobile-responsive scaffold ready. Share the reference
              prompt for {section.label} to build this section.
            </p>
          </div>
          <div className="shrink-0 font-mono text-xs text-zinc-500 dark:text-zinc-400">
            #{section.id}
          </div>
        </div>
      </div>
    </SectionContainer>
  );
}
