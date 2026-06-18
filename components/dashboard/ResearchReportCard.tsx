"use client";

import type { ReactElement } from "react";
import { useState } from "react";
import { useRouter } from "next/navigation";

type ResearchReportCardProps = {
  jobId: string;
  company: string;
};

const DOWNLOAD_FEEDBACK_MS = 3000;

export function ResearchReportCard({ jobId, company }: ResearchReportCardProps): ReactElement {
  const [isDownloading, setIsDownloading] = useState(false);
  const [isRegenerating, setIsRegenerating] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  async function handleDownload(): Promise<void> {
    setIsDownloading(true);
    setError(null);

    try {
      const response = await fetch(`/api/agent/research/pdf?jobId=${jobId}`);

      if (!response.ok) {
        const result = (await response.json().catch(() => null)) as {
          error?: string;
        } | null;
        setError(result?.error ?? "Download failed. Please regenerate the report.");
        return;
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "interview-prep.pdf";
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => {
        URL.revokeObjectURL(url);
      }, 0);
    } catch {
      setError("Download failed. Please try again.");
    } finally {
      setTimeout(() => {
        setIsDownloading(false);
      }, DOWNLOAD_FEEDBACK_MS);
    }
  }

  async function handleRegenerate(): Promise<void> {
    setIsRegenerating(true);
    setError(null);

    try {
      const response = await fetch("/api/agent/research", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jobId }),
      });

      const result = (await response.json()) as { success: boolean; error?: string };

      if (!result.success) {
        setError(result.error ?? "Regeneration failed. Please try again.");
        return;
      }

      router.refresh();
    } catch {
      setError("Regeneration failed. Please try again.");
    } finally {
      setIsRegenerating(false);
    }
  }

  async function handleDelete(): Promise<void> {
    setIsDeleting(true);
    setError(null);

    try {
      const response = await fetch("/api/agent/research/pdf", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jobId }),
      });

      const result = (await response.json()) as { success: boolean; error?: string };

      if (!result.success) {
        setError(result.error ?? "Delete failed. Please try again.");
        return;
      }

      router.refresh();
    } catch {
      setError("Delete failed. Please try again.");
    } finally {
      setIsDeleting(false);
    }
  }

  const isBusy = isDownloading || isRegenerating || isDeleting;

  return (
    <section className="rounded-xl border border-border bg-surface p-6 shadow-sm">
      <h2 className="text-base font-semibold leading-6 text-text-primary">Company Research</h2>

      <div className="mt-5 flex items-start gap-3">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-md border border-success-foreground bg-success-lightest text-success-foreground">
          <svg
            aria-hidden="true"
            className="size-4"
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            viewBox="0 0 24 24"
          >
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <polyline points="14 2 14 8 20 8" />
            <line x1="16" x2="8" y1="13" y2="13" />
            <line x1="16" x2="8" y1="17" y2="17" />
            <polyline points="10 9 9 9 8 9" />
          </svg>
        </span>
        <div className="min-w-0">
          <p className="text-sm font-semibold leading-5 text-text-primary">Report ready</p>
          <p className="mt-0.5 truncate text-sm font-medium leading-5 text-text-secondary">
            {company}
          </p>
        </div>
      </div>

      {error ? (
        <p className="mt-4 rounded-md border border-border bg-surface-secondary px-3 py-2 text-sm font-medium leading-5 text-text-secondary">
          {error}
        </p>
      ) : null}

      <div className="mt-5 space-y-2">
        {/* Download — anchor triggers browser download; brief disabled state gives feedback */}
        <button
          className={[
            "inline-flex h-10 w-full items-center justify-center gap-2 rounded-md border px-4 text-sm font-semibold leading-5 shadow-sm transition-opacity",
            isDownloading
              ? "cursor-not-allowed border-border bg-surface-secondary text-text-muted opacity-60 pointer-events-none"
              : "border-accent bg-accent text-accent-foreground hover:bg-accent-dark",
          ].join(" ")}
          disabled={isBusy}
          onClick={() => {
            void handleDownload();
          }}
          type="button"
        >
          {isDownloading ? (
            <>
              <svg aria-hidden="true" className="size-4 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" fill="currentColor" />
              </svg>
              Downloading…
            </>
          ) : (
            <>
              <svg
                aria-hidden="true"
                className="size-4"
                fill="none"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                viewBox="0 0 24 24"
              >
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" x2="12" y1="15" y2="3" />
              </svg>
              Download PDF
            </>
          )}
        </button>

        <button
          className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-md border border-border bg-surface px-4 text-sm font-medium leading-5 text-text-primary shadow-sm hover:bg-surface-secondary disabled:cursor-not-allowed disabled:opacity-50"
          disabled={isBusy}
          onClick={() => { void handleRegenerate(); }}
          type="button"
        >
          {isRegenerating ? (
            <>
              <svg aria-hidden="true" className="size-4 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" fill="currentColor" />
              </svg>
              Researching…
            </>
          ) : (
            <>
              <svg
                aria-hidden="true"
                className="size-4"
                fill="none"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                viewBox="0 0 24 24"
              >
                <path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" />
                <path d="M21 3v5h-5" />
                <path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" />
                <path d="M8 16H3v5" />
              </svg>
              Regenerate Report
            </>
          )}
        </button>

        <button
          className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-md border border-error bg-surface px-4 text-sm font-medium leading-5 text-error shadow-sm hover:bg-surface-secondary disabled:cursor-not-allowed disabled:opacity-50"
          disabled={isBusy}
          onClick={() => { void handleDelete(); }}
          type="button"
        >
          {isDeleting ? (
            <>
              <svg aria-hidden="true" className="size-4 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" fill="currentColor" />
              </svg>
              Deleting…
            </>
          ) : (
            <>
              <svg
                aria-hidden="true"
                className="size-4"
                fill="none"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                viewBox="0 0 24 24"
              >
                <polyline points="3 6 5 6 21 6" />
                <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                <path d="M10 11v6" />
                <path d="M14 11v6" />
                <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
              </svg>
              Delete Report
            </>
          )}
        </button>
      </div>

      {isRegenerating ? (
        <p className="mt-3 text-xs font-medium leading-4 text-text-muted">
          Browsing the company website. This takes about 30–60 seconds.
        </p>
      ) : null}
    </section>
  );
}
