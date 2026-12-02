"use client";

import * as React from "react";
import { ArrowUpRight, Clock, Globe, Layers, X } from "lucide-react";
import {
  FrostedFolderLookbook,
  type FolderSheet,
} from "@/components/ui/frosted-folder-lookbook";
import { section5Meta, section5Sheets } from "@/data/section5";

export function Section5() {
  const [open, setOpen] = React.useState(false);
  const [selected, setSelected] = React.useState<FolderSheet | null>(null);

  return (
    <section
      id="section-5"
      aria-labelledby="section-5-heading"
      className="relative w-full border-t border-[rgb(23_20_18_/_0.13)] bg-[#f6f4f0] text-[#171412]"
    >
      {/* Top editorial drafting bar */}
      <div className="mx-auto w-full max-w-[1440px] px-4 pt-14 sm:px-6 sm:pt-18 lg:px-10">
        <div
          className={`flex flex-wrap items-center gap-4 ${
            section5Meta.eyebrow
              ? "justify-between border-b border-[rgb(23_20_18_/_0.13)] pb-5"
              : "justify-end"
          }`}
        >
          {section5Meta.eyebrow ? (
            <div className="flex items-center gap-2.5 font-[family-name:var(--font-ibm-plex-mono)] text-[11px] font-medium tracking-[0.16em] text-[#77716e] uppercase">
              <span
                className="size-1.5 rounded-full bg-[#ff4829]"
                aria-hidden="true"
              />
              <span>{section5Meta.eyebrow}</span>
            </div>
          ) : null}

          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-pressed={open}
            className="inline-flex items-center gap-2 rounded-full border border-[rgb(23_20_18_/_0.18)] bg-[#fbf9f5] px-4 py-1.5 font-[family-name:var(--font-ibm-plex-mono)] text-[11px] font-medium tracking-[0.06em] text-[#171412] transition-colors hover:border-[#ff4829] hover:text-[#ff4829] aria-[pressed=true]:border-[#ff4829] aria-[pressed=true]:bg-[#ff4829] aria-[pressed=true]:text-[#fbf9f5]"
          >
            <Layers className="size-3.5" aria-hidden="true" />
            {open ? "Close folio" : "Deal folio prints"}
          </button>
        </div>

        <div className="mt-6 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <h2
            id="section-5-heading"
            className="font-[family-name:var(--font-figtree)] text-3xl font-semibold tracking-[-0.03em] text-[#171412] sm:text-4xl"
          >
            {section5Meta.title}
          </h2>
          <p className="max-w-md text-sm leading-relaxed text-[#77716e]">
            {section5Meta.lead}
          </p>
        </div>
      </div>

      {/* Tabletop Frosted Obsidian Lookbook */}
      <FrostedFolderLookbook
        title={section5Meta.folderTitle}
        subtitle={section5Meta.folderSubtitle}
        line={section5Meta.folderLine}
        footer={section5Meta.folderFooter}
        wordmark={section5Meta.wordmark}
        sheets={section5Sheets}
        openLabel="Open folio"
        closeLabel="Close folio"
        tint="#ff4829"
        paper="#fbf9f5"
        background="#f6f4f0"
        open={open}
        onOpenChange={(next) => {
          setOpen(next);
          if (!next) setSelected(null);
        }}
        onSheetSelect={(sheet) => setSelected(sheet)}
        height="clamp(520px, 76svh, 740px)"
      />

      {/* Quick Print Detail Bar when user selects a dealt print */}
      {selected ? (
        <div className="mx-auto w-full max-w-[1440px] px-4 pb-12 sm:px-6 lg:px-10">
          <div
            role="region"
            aria-label={`${selected.title} print details`}
            className="rounded-2xl border border-[rgb(23_20_18_/_0.2)] bg-[#fbf9f5] p-5 shadow-[0_20px_44px_-24px_rgba(23,20,18,0.28)] sm:p-7"
          >
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[rgb(23_20_18_/_0.12)] pb-4">
              <div>
                <p className="font-[family-name:var(--font-ibm-plex-mono)] text-[10.5px] tracking-[0.14em] text-[#ff4829] uppercase">
                  {selected.code ?? "Print"} · {selected.detail}
                </p>
                <h3 className="mt-1 font-[family-name:var(--font-figtree)] text-2xl font-semibold tracking-[-0.02em] text-[#171412]">
                  {selected.title}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close print breakdown"
                className="inline-flex size-8 items-center justify-center rounded-full border border-[rgb(23_20_18_/_0.16)] bg-[#efe9df] text-[#171412] transition-colors hover:border-[#ff4829] hover:text-[#ff4829]"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-4 flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
              <p className="max-w-2xl text-sm leading-relaxed text-[#171412]/88 sm:text-base">
                {selected.summary}
              </p>
              <div className="flex flex-wrap items-center gap-2">
                {selected.metrics?.map((metric) => (
                  <span
                    key={metric}
                    className="rounded-full border border-[rgb(23_20_18_/_0.14)] bg-[#efe9df] px-3 py-1 font-[family-name:var(--font-ibm-plex-mono)] text-[10.5px] text-[#171412]"
                  >
                    {metric}
                  </span>
                ))}
                {selected.href && selected.hrefLabel ? (
                  <a
                    href={selected.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#ff4829] bg-[#ff4829] px-3.5 py-1.5 font-[family-name:var(--font-ibm-plex-mono)] text-[10.5px] font-medium text-[#fbf9f5] transition-colors hover:border-[#171412] hover:bg-[#171412]"
                  >
                    <Globe className="size-3.5" aria-hidden="true" />
                    <span>Visit {selected.hrefLabel}</span>
                    <ArrowUpRight className="size-3.5" aria-hidden="true" />
                  </a>
                ) : selected.statusBadge ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[rgb(255_72_41_/_0.3)] bg-[#fff6f2] px-3 py-1 font-[family-name:var(--font-ibm-plex-mono)] text-[10.5px] text-[#171412]">
                    <Clock className="size-3.5 text-[#ff4829]" aria-hidden="true" />
                    <span>{selected.statusBadge}</span>
                  </span>
                ) : null}
                <a
                  href="#section-7"
                  className="inline-flex items-center gap-1 rounded-full bg-[#171412] px-4 py-1.5 text-xs font-semibold text-[#fbf9f5] transition-colors hover:bg-[#ff4829]"
                >
                  Work together
                  <ArrowUpRight className="size-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
