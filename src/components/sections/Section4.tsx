"use client";

import * as React from "react";
import {
  ArrowUpRight,
  Award,
  Briefcase,
  CheckCircle2,
  Clock,
  FolderOpen,
  Globe,
  Layers,
  RotateCcw,
  Sparkles,
  X,
} from "lucide-react";
import GlassFolder, { type FolderFile } from "@/components/ui/glass-folder-cards";
import {
  EXTRA_ERP_SHEETS,
  RESUME_PROFILE_META,
  RESUME_PROJECTS,
  section4Folders,
  type ResumeSheetDetail,
} from "@/data/section4";

interface ModalState {
  projectId: string;
  activeSheet?: ResumeSheetDetail;
}

const STAGE_HINTS: Record<0 | 1 | 2, string> = {
  0: "1 · Click to open Project Exposure",
  1: "2 · Double-click to fan modules",
  2: "3 · Click again or card for Resume Popup",
};

export function Section4() {
  const [stageMap, setStageMap] = React.useState<Record<string, 0 | 1 | 2>>({});
  const [modalState, setModalState] = React.useState<ModalState | null>(null);
  const [resetEpoch, setResetEpoch] = React.useState(0);
  const [customSheets, setCustomSheets] = React.useState<
    Record<string, ResumeSheetDetail>
  >({});

  const extraIdxRef = React.useRef(0);
  const allFanned = section4Folders.every((f) => (stageMap[f.id] ?? 0) === 2);

  const toggleAllFolders = () => {
    if (allFanned) {
      setStageMap({});
      return;
    }
    const next: Record<string, 0 | 1 | 2> = {};
    for (const f of section4Folders) next[f.id] = 2;
    setStageMap(next);
  };

  const openProjectModal = React.useCallback(
    (projectId: string, file?: FolderFile) => {
      const project = RESUME_PROJECTS[projectId];
      if (!project) return;
      const activeSheet = file
        ? (customSheets[file.name] ??
          project.sheetDetails[file.name] ?? {
            name: file.name,
            meta: file.meta ?? project.folderLabel,
            focusSummary: project.summary,
          })
        : project.sheetDetails["Project Exposure"];
      setModalState({ projectId, activeSheet });
    },
    [customSheets]
  );

  const handleAddErpSheet = (): FolderFile => {
    const pick =
      EXTRA_ERP_SHEETS[extraIdxRef.current % EXTRA_ERP_SHEETS.length];
    extraIdxRef.current += 1;
    setCustomSheets((prev) => ({ ...prev, [pick.name]: pick.detail }));
    return {
      name: pick.name,
      meta: pick.meta,
    };
  };

  const handleResetVault = () => {
    extraIdxRef.current = 0;
    setCustomSheets({});
    setModalState(null);
    setStageMap({});
    setResetEpoch((n) => n + 1);
  };

  // Keyboard Escape dismissal for the resume project modal
  React.useEffect(() => {
    if (!modalState) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setModalState(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [modalState]);

  const activeProject = modalState
    ? RESUME_PROJECTS[modalState.projectId]
    : null;

  return (
    <section
      id="section-4"
      aria-labelledby="section-4-heading"
      className="relative w-full border-t border-[rgb(23_20_18_/_0.13)] bg-[#f6f4f0] text-[#171412]"
      style={{ overflowX: "clip" }}
    >
      {/* Subtle drafting dot-paper texture matching Section 2 */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-45"
        style={{
          backgroundImage:
            "radial-gradient(rgb(23 20 18 / 0.14) 1px, transparent 1.1px)",
          backgroundSize: "24px 24px",
        }}
      />

      <div className="relative mx-auto w-full max-w-[1440px] px-4 py-14 sm:px-6 sm:py-20 lg:px-10 lg:py-24">
        {/* Top action controls */}
        <div className="flex flex-wrap items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={toggleAllFolders}
            aria-pressed={allFanned}
            className="inline-flex items-center gap-2 rounded-full border border-[rgb(23_20_18_/_0.18)] bg-[#fbf9f5] px-3.5 py-1.5 font-[family-name:var(--font-ibm-plex-mono)] text-[11px] font-medium tracking-[0.06em] text-[#171412] transition-colors hover:border-[#ff4829] hover:text-[#ff4829] aria-[pressed=true]:border-[#ff4829] aria-[pressed=true]:bg-[#ff4829] aria-[pressed=true]:text-[#fbf9f5]"
          >
            <FolderOpen className="size-3.5" aria-hidden="true" />
            {allFanned ? "Collapse folders" : "Fan all open"}
          </button>

          <button
            type="button"
            onClick={handleResetVault}
            className="inline-flex items-center gap-1.5 rounded-full border border-[rgb(23_20_18_/_0.14)] bg-[#efe9df] px-3.5 py-1.5 font-[family-name:var(--font-ibm-plex-mono)] text-[11px] font-medium tracking-[0.06em] text-[#171412] transition-colors hover:border-[#171412]"
          >
            <RotateCcw className="size-3" aria-hidden="true" />
            Reset
          </button>
        </div>

        {/* Section Title & Lead */}
        <div className="mt-6 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <h2
              id="section-4-heading"
              className="font-[family-name:var(--font-figtree)] text-3xl font-semibold tracking-[-0.03em] text-[#171412] sm:text-4xl lg:text-5xl"
            >
              Production SaaS builds, microservices &amp; AI systems.
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-[#77716e] sm:text-base">
            Click a folder to reveal its <strong className="font-semibold text-[#171412]">Project Exposure</strong> file, double-click to fan open all modules, and click a 3rd time (or pick any fanned card) to open the full resume project pop-up.
          </p>
        </div>

        {/* Three Interactive Glass Folders */}
        <div className="mt-12 grid grid-cols-1 items-end justify-items-center gap-x-10 gap-y-20 pt-12 md:grid-cols-2 xl:grid-cols-3">
          {section4Folders.map((folder) => {
            const currentStage = stageMap[folder.id] ?? 0;
            const firstSheet = folder.props.files?.[0];
            const extraMenu =
              folder.props.action === "more"
                ? [
                    {
                      label: "Open resume popup",
                      onSelect: () => openProjectModal(folder.id, firstSheet),
                    },
                    {
                      label: allFanned ? "Collapse all folders" : "Fan all folders",
                      onSelect: toggleAllFolders,
                    },
                    {
                      label: "Reset vault",
                      danger: true,
                      onSelect: handleResetVault,
                    },
                  ]
                : [];

            return (
              <div
                key={`${folder.id}-${resetEpoch}`}
                className="flex w-full max-w-[340px] flex-col items-center gap-4"
              >
                <GlassFolder
                  {...folder.props}
                  stage={currentStage}
                  onStageChange={(next) =>
                    setStageMap((prev) => ({ ...prev, [folder.id]: next }))
                  }
                  onThirdClick={() => openProjectModal(folder.id, firstSheet)}
                  onAdd={
                    folder.props.action === "add"
                      ? () => handleAddErpSheet()
                      : undefined
                  }
                  menu={extraMenu}
                  onFileSelect={(file) => openProjectModal(folder.id, file)}
                />

                <div className="flex items-center gap-2 rounded-full border border-[rgb(23_20_18_/_0.12)] bg-[#fbf9f5] px-3.5 py-1.5 font-[family-name:var(--font-ibm-plex-mono)] text-[10.5px] tracking-[0.04em] text-[#77716e] shadow-xs">
                  <span
                    className={`size-1.5 rounded-full transition-colors ${
                      currentStage > 0 ? "bg-[#ff4829]" : "bg-[#77716e]/40"
                    }`}
                    aria-hidden="true"
                  />
                  <span className="text-[#171412]">{STAGE_HINTS[currentStage]}</span>
                  {currentStage > 0 ? (
                    <button
                      type="button"
                      onClick={() =>
                        setStageMap((prev) => ({ ...prev, [folder.id]: 0 }))
                      }
                      className="ml-1 border-l border-[rgb(23_20_18_/_0.14)] pl-2 text-[#ff4829] hover:underline"
                    >
                      Close
                    </button>
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>

        <p className="mt-12 text-center font-[family-name:var(--font-ibm-plex-mono)] text-[11px] tracking-[0.18em] text-[#77716e] uppercase">
          1st Click: Project Exposure · Double-Click: Fan Modules · 3rd Click: Open Projects Pop-Up
        </p>
      </div>

      {/* 3rd-Click Resume Projects Pop-Up Modal */}
      {activeProject && modalState ? (
        <div
          data-vault-modal="1"
          role="dialog"
          aria-modal="true"
          aria-labelledby="vault-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[rgb(23_20_18_/_0.62)] p-4 backdrop-blur-sm sm:p-6"
          onClick={(e) => {
            if (e.target === e.currentTarget) setModalState(null);
          }}
        >
          <div className="relative max-h-[88svh] w-full max-w-4xl overflow-y-auto overscroll-contain rounded-2xl border border-[rgb(23_20_18_/_0.2)] bg-[#fbf9f5] p-6 text-[#171412] shadow-[0_32px_80px_-24px_rgba(23,20,18,0.45)] sm:p-8">
            {/* Single Active File Badge + Close Button */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[rgb(23_20_18_/_0.12)] pb-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-2 rounded-full border border-[#171412] bg-[#171412] px-3.5 py-1 font-[family-name:var(--font-ibm-plex-mono)] text-[11px] text-[#fbf9f5]">
                  <span className="size-1.5 rounded-full bg-[#ff4829]" aria-hidden="true" />
                  <span>{activeProject.folderLabel}</span>
                </span>
                {activeProject.liveUrl && activeProject.liveLabel ? (
                  <a
                    href={activeProject.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-[rgb(255_72_41_/_0.3)] bg-[#fff6f2] px-3 py-1 font-[family-name:var(--font-ibm-plex-mono)] text-[11px] text-[#ff4829] transition-colors hover:border-[#ff4829] hover:bg-[#ff4829] hover:text-[#fbf9f5]"
                  >
                    <Globe className="size-3" aria-hidden="true" />
                    <span>{activeProject.liveLabel}</span>
                    <ArrowUpRight className="size-3" aria-hidden="true" />
                  </a>
                ) : activeProject.statusNote ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[rgb(23_20_18_/_0.16)] bg-[#efe9df] px-3 py-1 font-[family-name:var(--font-ibm-plex-mono)] text-[11px] text-[#4e4946]">
                    <Clock className="size-3 text-[#ff4829]" aria-hidden="true" />
                    <span>Upcoming Release</span>
                  </span>
                ) : null}
              </div>

              <button
                type="button"
                onClick={() => setModalState(null)}
                aria-label="Close resume project popup"
                className="inline-flex size-9 items-center justify-center rounded-full border border-[rgb(23_20_18_/_0.16)] bg-[#efe9df] text-[#171412] transition-colors hover:border-[#ff4829] hover:text-[#ff4829]"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            </div>

            {/* Active Project Header */}
            <div className="mt-5">
              <div className="flex flex-wrap items-center gap-2 font-[family-name:var(--font-ibm-plex-mono)] text-[11px] tracking-[0.12em] text-[#ff4829] uppercase">
                <Briefcase className="size-3.5" aria-hidden="true" />
                <span>{activeProject.badge}</span>
                <span className="text-[#77716e]">·</span>
                <span className="text-[#77716e]">{activeProject.period}</span>
              </div>

              <h3
                id="vault-modal-title"
                className="mt-2 font-[family-name:var(--font-figtree)] text-2xl font-semibold tracking-[-0.025em] text-[#171412] sm:text-3xl"
              >
                {activeProject.title}
              </h3>

              <p className="mt-1 font-[family-name:var(--font-ibm-plex-mono)] text-xs text-[#77716e]">
                {activeProject.organization}
              </p>

              <p className="mt-3 text-sm leading-relaxed text-[#171412]/88 sm:text-base">
                {activeProject.summary}
              </p>
            </div>

            {/* Selected Sheet Focus Banner (when a specific fanned module was clicked) */}
            {modalState.activeSheet ? (
              <div className="mt-5 rounded-xl border border-[rgb(255_72_41_/_0.32)] bg-[#f6f4f0] px-4 py-3.5">
                <div className="flex flex-wrap items-center gap-2 font-[family-name:var(--font-ibm-plex-mono)] text-[10.5px] tracking-[0.12em] text-[#ff4829] uppercase">
                  <Sparkles className="size-3.5" aria-hidden="true" />
                  <span>Focused Sheet: {modalState.activeSheet.name}</span>
                  <span className="text-[#77716e]">·</span>
                  <span className="text-[#77716e]">{modalState.activeSheet.meta}</span>
                </div>
                <p className="mt-1.5 text-sm leading-relaxed text-[#171412]">
                  {modalState.activeSheet.focusSummary}
                </p>
              </div>
            ) : null}

            {/* Stack Pills & Resume Impact Bullets */}
            <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="lg:col-span-4">
                {activeProject.suiteModules && activeProject.suiteModules.length > 0 && (
                  <div className="mb-5 rounded-2xl border border-[rgb(23_20_18_/_0.12)] bg-[#f6f4f0] p-4">
                    <div className="flex items-center gap-1.5 font-[family-name:var(--font-ibm-plex-mono)] text-[10px] tracking-[0.12em] text-[#77716e] uppercase">
                      <Layers className="size-3.5 text-[#ff4829]" aria-hidden="true" />
                      <span>Core ERP Suites</span>
                    </div>
                    <div className="mt-3 space-y-2">
                      {activeProject.suiteModules.map((mod) => (
                        <div
                          key={mod.code}
                          className="rounded-xl border border-[rgb(23_20_18_/_0.1)] bg-[#fbf9f5] px-3 py-2"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-[family-name:var(--font-ibm-plex-mono)] text-[11px] font-semibold tracking-[0.08em] text-[#ff4829]">
                              {mod.code}
                            </span>
                            <span className="text-[11.5px] font-semibold text-[#171412]">
                              {mod.title}
                            </span>
                          </div>
                          <p className="mt-0.5 text-[11.5px] leading-snug text-[#4e4946]">
                            {mod.focus}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex items-center gap-1.5 font-[family-name:var(--font-ibm-plex-mono)] text-[10.5px] tracking-[0.12em] text-[#77716e] uppercase">
                  <Layers className="size-3.5 text-[#ff4829]" aria-hidden="true" />
                  <span>Tech Stack</span>
                </div>
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {activeProject.stack.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-full border border-[rgb(23_20_18_/_0.14)] bg-[#efe9df] px-3 py-1 font-[family-name:var(--font-ibm-plex-mono)] text-[10.5px] text-[#171412]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>

                <div className="mt-5 rounded-xl border border-[rgb(23_20_18_/_0.12)] bg-[#f6f4f0] p-3.5">
                  <div className="flex items-center gap-1.5 font-[family-name:var(--font-ibm-plex-mono)] text-[10px] tracking-[0.1em] text-[#77716e] uppercase">
                    <Award className="size-3.5 text-[#ff4829]" aria-hidden="true" />
                    <span>Education &amp; Credentials</span>
                  </div>
                  <p className="mt-1.5 text-xs font-medium text-[#171412]">
                    {RESUME_PROFILE_META.education}
                  </p>
                  <ul className="mt-2 space-y-1 text-[11px] text-[#77716e]">
                    {RESUME_PROFILE_META.certifications.map((cert) => (
                      <li key={cert}>• {cert}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="lg:col-span-8">
                <p className="font-[family-name:var(--font-ibm-plex-mono)] text-[10.5px] tracking-[0.12em] text-[#77716e] uppercase">
                  Resume Key Achievements &amp; Architecture Impact
                </p>
                <ul className="mt-2.5 grid gap-2.5">
                  {activeProject.highlights.map((bullet) => (
                    <li
                      key={bullet}
                      className="flex items-start gap-2.5 rounded-xl border border-[rgb(23_20_18_/_0.1)] bg-[#f6f4f0] px-4 py-3 text-sm leading-relaxed text-[#171412]"
                    >
                      <CheckCircle2
                        className="mt-0.5 size-4 shrink-0 text-[#ff4829]"
                        aria-hidden="true"
                      />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[rgb(23_20_18_/_0.12)] pt-4">
                  <div className="flex flex-wrap items-center gap-2">
                    {activeProject.liveUrl && activeProject.liveLabel ? (
                      <a
                        href={activeProject.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-full border border-[#ff4829] bg-[#ff4829] px-3.5 py-1.5 font-[family-name:var(--font-ibm-plex-mono)] text-[11px] font-medium text-[#fbf9f5] transition-colors hover:border-[#171412] hover:bg-[#171412]"
                      >
                        <Globe className="size-3.5" aria-hidden="true" />
                        <span>Visit {activeProject.liveLabel}</span>
                        <ArrowUpRight className="size-3.5" aria-hidden="true" />
                      </a>
                    ) : activeProject.statusNote ? (
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-[rgb(255_72_41_/_0.28)] bg-[#fff6f2] px-3.5 py-1.5 font-[family-name:var(--font-ibm-plex-mono)] text-[11px] text-[#171412]">
                        <Clock className="size-3.5 text-[#ff4829]" aria-hidden="true" />
                        <span>{activeProject.statusNote}</span>
                      </span>
                    ) : null}

                    <a
                      href={RESUME_PROFILE_META.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full border border-[rgb(23_20_18_/_0.16)] bg-[#efe9df] px-3.5 py-1.5 font-[family-name:var(--font-ibm-plex-mono)] text-[11px] text-[#171412] transition-colors hover:border-[#ff4829] hover:text-[#ff4829]"
                    >
                      GitHub Profile
                      <ArrowUpRight className="size-3.5" aria-hidden="true" />
                    </a>
                    <a
                      href={RESUME_PROFILE_META.linkedinUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full border border-[rgb(23_20_18_/_0.16)] bg-[#efe9df] px-3.5 py-1.5 font-[family-name:var(--font-ibm-plex-mono)] text-[11px] text-[#171412] transition-colors hover:border-[#ff4829] hover:text-[#ff4829]"
                    >
                      LinkedIn
                      <ArrowUpRight className="size-3.5" aria-hidden="true" />
                    </a>
                  </div>

                  <a
                    href="#section-7"
                    onClick={() => setModalState(null)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#171412] px-4 py-2 text-xs font-semibold text-[#fbf9f5] transition-colors hover:bg-[#ff4829]"
                  >
                    Discuss this project
                    <ArrowUpRight className="size-3.5" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
