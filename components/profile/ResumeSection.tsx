"use client";

import type { ChangeEvent, ReactElement, RefObject } from "react";

import type { SavedResume } from "@/types/profile";

type ResumeSectionProps = {
  error: string;
  extractError: string;
  generateError: string;
  generatedResumeKey: string;
  generatedCoverLetterKey: string;
  fileInputRef: RefObject<HTMLInputElement | null>;
  isDeleting: boolean;
  isExtracting: boolean;
  isGenerating: boolean;
  isSavingGenerated: boolean;
  isSuccess: boolean;
  isUploading: boolean;
  message: string;
  resumeFileName: string;
  savedResumes: SavedResume[];
  onDelete: (key: string) => void;
  onExtract: () => void;
  onGenerate: () => void;
  onSaveGenerated: () => void;
  onResumeChange: (event: ChangeEvent<HTMLInputElement>) => void;
  onSelectResume: () => void;
};

function TrashIcon(): ReactElement {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="size-4">
      <path fillRule="evenodd" d="M8.75 1A2.75 2.75 0 0 0 6 3.75v.443c-.795.077-1.584.176-2.365.298a.75.75 0 1 0 .23 1.482l.149-.022.841 10.518A2.75 2.75 0 0 0 7.596 19h4.807a2.75 2.75 0 0 0 2.742-2.53l.841-10.52.149.023a.75.75 0 0 0 .23-1.482A41.03 41.03 0 0 0 14 4.193V3.75A2.75 2.75 0 0 0 11.25 1h-2.5ZM10 4c.84 0 1.673.025 2.5.075V3.75c0-.69-.56-1.25-1.25-1.25h-2.5c-.69 0-1.25.56-1.25 1.25v.325C8.327 4.025 9.16 4 10 4ZM8.58 7.72a.75.75 0 0 0-1.5.06l.3 7.5a.75.75 0 1 0 1.5-.06l-.3-7.5Zm4.34.06a.75.75 0 1 0-1.5-.06l-.3 7.5a.75.75 0 1 0 1.5.06l.3-7.5Z" clipRule="evenodd" />
    </svg>
  );
}

export function ResumeSection({
  error,
  extractError,
  generateError,
  generatedResumeKey,
  generatedCoverLetterKey,
  fileInputRef,
  isDeleting,
  isExtracting,
  isGenerating,
  isSavingGenerated,
  isSuccess,
  isUploading,
  message,
  resumeFileName,
  savedResumes,
  onDelete,
  onExtract,
  onGenerate,
  onSaveGenerated,
  onResumeChange,
  onSelectResume,
}: ResumeSectionProps): ReactElement {
  const hasCurrentResume = savedResumes.some((r) => r.isCurrent);
  const hasSavedResume = savedResumes.length > 0;

  return (
    <section className="rounded-xl border border-border bg-surface p-8 shadow-sm">
      <div>
        <h2 className="text-xl font-semibold leading-7 text-text-primary">Resume</h2>
        <p className="mt-1 text-sm font-medium leading-5 text-text-secondary">
          Upload an existing resume to save it with your profile. Extraction and generation arrive in the next steps.
        </p>
      </div>

      <input
        ref={fileInputRef}
        accept="application/pdf,.pdf"
        className="sr-only"
        onChange={onResumeChange}
        type="file"
      />

      {hasSavedResume ? (
        <div className="mt-6 flex flex-col gap-2 rounded-xl border border-dashed border-border-muted bg-surface-secondary px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm font-medium leading-5 text-text-secondary">
            {isUploading
              ? resumeFileName
                ? `Uploading ${resumeFileName}…`
                : "Uploading…"
              : resumeFileName || "Upload a newer version of your resume"}
          </p>
          <div className="flex flex-col items-start gap-2 sm:items-end">
            <button
              type="button"
              disabled={isUploading}
              onClick={onSelectResume}
              className="shrink-0 rounded-md border border-border bg-surface px-5 py-2.5 text-sm font-medium leading-5 text-text-primary shadow-sm hover:bg-surface-secondary disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isUploading ? "Uploading…" : "Upload Resume"}
            </button>
            {message ? (
              <p
                aria-live="polite"
                className={`text-xs font-medium leading-4 ${isSuccess ? "text-success-foreground" : "text-error"}`}
              >
                {message}
              </p>
            ) : null}
            {error ? <p className="text-xs font-medium leading-4 text-error">{error}</p> : null}
          </div>
        </div>
      ) : (
        <div className="mt-8 rounded-xl border border-dashed border-border-muted bg-surface-secondary px-6 py-12 text-center">
          <div className="mx-auto flex size-14 items-center justify-center rounded-full border border-border bg-surface text-accent shadow-sm">
            <span className="text-2xl leading-none">^</span>
          </div>
          <p className="mt-5 text-base font-semibold leading-6 text-text-primary">
            {isUploading ? "Uploading resume…" : resumeFileName || "Click to upload or drag and drop"}
          </p>
          <p className="mt-1 text-sm font-medium leading-5 text-text-secondary">
            PDF formatting only. Maximum file size 5MB.
          </p>
          <button
            type="button"
            disabled={isUploading}
            onClick={onSelectResume}
            className="mt-6 rounded-md border border-border bg-surface px-5 py-3 text-sm font-medium leading-5 text-text-primary shadow-sm hover:bg-surface-secondary disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isUploading ? "Uploading…" : "Upload Resume"}
          </button>
          {message ? (
            <p
              aria-live="polite"
              className={`mt-3 text-xs font-medium leading-4 ${isSuccess ? "text-success-foreground" : "text-error"}`}
            >
              {message}
            </p>
          ) : null}
          {error ? <p className="mt-3 text-xs font-medium leading-4 text-error">{error}</p> : null}
        </div>
      )}

      <div className="mt-6 border-t border-border pt-6">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
          <h3 className="text-base font-semibold leading-6 text-text-primary">Saved resumes</h3>
          <p className="text-xs font-medium leading-4 text-text-secondary">Latest two files are viewable.</p>
        </div>
        {savedResumes.length > 0 ? (
          <div className="mt-4 flex flex-col gap-3">
            {savedResumes.map((resume) => (
              <div
                key={resume.key}
                className={`flex flex-col gap-3 rounded-md border border-border px-4 py-3 sm:flex-row sm:items-center sm:justify-between ${resume.isViewable ? "bg-surface" : "bg-surface-secondary opacity-60"}`}
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="wrap-break-word text-sm font-semibold leading-5 text-text-primary">{resume.name}</p>
                    {resume.isCurrent ? (
                      <span className="rounded-full bg-success-lightest px-2 py-0.5 text-xs font-medium leading-4 text-success-foreground">
                        Current
                      </span>
                    ) : null}
                    {!resume.isViewable ? (
                      <span className="rounded-full bg-surface-muted px-2 py-0.5 text-xs font-medium leading-4 text-text-muted">
                        Archived
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-1 text-xs font-medium leading-4 text-text-secondary">
                    Uploaded {resume.uploadedAt ? resume.uploadedAt.slice(0, 10) : "—"}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  {resume.isViewable ? (
                    <a
                      href={`/api/resume/view?key=${encodeURIComponent(resume.key)}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex justify-center rounded-md border border-border bg-surface px-4 py-2 text-sm font-medium leading-5 text-text-primary shadow-sm hover:bg-surface-secondary"
                    >
                      View
                    </a>
                  ) : (
                    <span className="inline-flex justify-center rounded-md border border-border bg-surface px-4 py-2 text-sm font-medium leading-5 text-text-muted cursor-not-allowed select-none">
                      View
                    </span>
                  )}
                  <button
                    type="button"
                    disabled={isDeleting}
                    onClick={() => onDelete(resume.key)}
                    aria-label={`Delete ${resume.name}`}
                    className="flex size-8 items-center justify-center rounded-md border border-border bg-surface text-text-secondary shadow-sm hover:bg-error hover:text-error-foreground disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <TrashIcon />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-4 rounded-md border border-border bg-surface-secondary px-4 py-3 text-sm font-medium leading-5 text-text-secondary">
            No resume saved yet.
          </p>
        )}
      </div>

      <div className="mt-8 flex flex-col gap-4 border-t border-border pt-6">
        {hasCurrentResume ? (
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-semibold leading-5 text-text-primary">Auto-fill profile from resume</p>
              <p className="mt-0.5 text-sm font-medium leading-5 text-text-secondary">
                AI reads your current resume and populates the fields below.
              </p>
              {extractError ? (
                <p className="mt-1 text-xs font-medium leading-4 text-error">{extractError}</p>
              ) : null}
            </div>
            <button
              type="button"
              disabled={isExtracting || isUploading}
              onClick={onExtract}
              className="shrink-0 rounded-md border border-accent bg-accent px-5 py-3 text-sm font-semibold leading-5 text-accent-foreground shadow-sm hover:bg-accent-dark disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isExtracting ? "Extracting…" : "Extract from Resume"}
            </button>
          </div>
        ) : null}
        <div className={`flex flex-col gap-3 ${hasCurrentResume ? "border-t border-border pt-4" : ""}`}>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-medium leading-5 text-text-secondary">Need a fresh document based on the fields below?</p>
              {generateError ? (
                <p className="mt-1 text-xs font-medium leading-4 text-error">{generateError}</p>
              ) : null}
            </div>
            <button
              type="button"
              disabled={isGenerating || isUploading || isExtracting}
              onClick={onGenerate}
              className="shrink-0 rounded-md border border-accent bg-accent px-5 py-3 text-sm font-semibold leading-5 text-accent-foreground shadow-sm hover:bg-accent-dark disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isGenerating ? "Generating…" : "Generate Resume from Profile"}
            </button>
          </div>
          {(generatedResumeKey || generatedCoverLetterKey) && !isGenerating ? (
            <div className="flex flex-col gap-3 rounded-md border border-success bg-success-lightest px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm font-medium leading-5 text-success-foreground">
                {generatedResumeKey && generatedCoverLetterKey
                  ? "CV and cover letter generated."
                  : generatedCoverLetterKey
                    ? "Cover letter generated."
                    : "Resume generated successfully."}
              </p>
              <div className="flex shrink-0 flex-wrap items-center gap-2">
                {generatedResumeKey ? (
                  <a
                    href={`/api/resume/view?key=${encodeURIComponent(generatedResumeKey)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex justify-center rounded-md border border-border bg-surface px-4 py-2 text-sm font-medium leading-5 text-text-primary shadow-sm hover:bg-surface-secondary"
                  >
                    View CV
                  </a>
                ) : null}
                {generatedCoverLetterKey ? (
                  <a
                    href={`/api/resume/view?key=${encodeURIComponent(generatedCoverLetterKey)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex justify-center rounded-md border border-border bg-surface px-4 py-2 text-sm font-medium leading-5 text-text-primary shadow-sm hover:bg-surface-secondary"
                  >
                    View Cover Letter
                  </a>
                ) : null}
                {generatedResumeKey ? (
                  <button
                    type="button"
                    disabled={isSavingGenerated}
                    onClick={onSaveGenerated}
                    className="inline-flex justify-center rounded-md border border-accent bg-accent px-4 py-2 text-sm font-semibold leading-5 text-accent-foreground shadow-sm hover:bg-accent-dark disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {isSavingGenerated ? "Saving…" : "Save to Library"}
                  </button>
                ) : null}
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
