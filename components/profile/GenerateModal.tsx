"use client";

import type { ReactElement } from "react";

export type GenerateMode = "cv" | "cv_cover" | "cover";

type ModalOption = {
  mode: GenerateMode;
  label: string;
  description: string;
  badge?: string;
};

const OPTIONS: ModalOption[] = [
  {
    mode: "cv",
    label: "CV Only",
    description: "Generate a polished, multi-page resume from your profile.",
  },
  {
    mode: "cv_cover",
    label: "CV + Cover Letter",
    description: "Generate both a resume and a personalised cover letter.",
    badge: "Recommended",
  },
  {
    mode: "cover",
    label: "Cover Letter Only",
    description: "Generate a personalised cover letter based on your preferences.",
  },
];

type GenerateModalProps = {
  isOpen: boolean;
  isGenerating: boolean;
  onClose: () => void;
  onSelect: (mode: GenerateMode) => void;
};

export function GenerateModal({
  isOpen,
  isGenerating,
  onClose,
  onSelect,
}: GenerateModalProps): ReactElement | null {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-overlay"
        onClick={onClose}
        aria-hidden="true"
      />
      {/* Card */}
      <div className="relative z-10 w-full max-w-md rounded-xl border border-border bg-surface p-6 shadow-xl">
        <div className="mb-5">
          <h2 className="text-lg font-semibold leading-6 text-text-primary">Generate Documents</h2>
          <p className="mt-1 text-sm font-medium leading-5 text-text-secondary">
            Choose what to generate from your profile.
          </p>
        </div>

        <div className="flex flex-col gap-3">
          {OPTIONS.map(({ mode, label, description, badge }) => (
            <button
              key={mode}
              type="button"
              disabled={isGenerating}
              onClick={() => onSelect(mode)}
              className="flex flex-col gap-1 rounded-lg border border-border bg-surface-secondary px-4 py-4 text-left transition-colors hover:border-accent hover:bg-surface disabled:cursor-not-allowed disabled:opacity-60"
            >
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold leading-5 text-text-primary">{label}</span>
                {badge ? (
                  <span className="rounded-full border border-accent px-2 py-0.5 text-xs font-semibold leading-4 text-accent">
                    {badge}
                  </span>
                ) : null}
              </div>
              <span className="text-xs font-medium leading-4 text-text-secondary">{description}</span>
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-4 w-full rounded-md border border-border bg-surface px-4 py-2.5 text-sm font-medium leading-5 text-text-secondary hover:bg-surface-secondary"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}
