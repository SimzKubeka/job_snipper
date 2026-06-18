"use client";

import type { ReactElement } from "react";
import { useState } from "react";
import { useRouter } from "next/navigation";

type ResearchButtonProps = {
  jobId: string;
};

export function ResearchButton({ jobId }: ResearchButtonProps): ReactElement {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  async function handleResearch(): Promise<void> {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/agent/research", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jobId }),
      });

      const result = (await response.json()) as { success: boolean; error?: string };

      if (!result.success) {
        setError(result.error ?? "Research failed. Please try again.");
        return;
      }

      router.refresh();
    } catch {
      setError("Research failed. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="mt-4 flex flex-col gap-3">
      {error ? (
        <p className="rounded-md border border-border bg-surface-secondary px-3 py-2 text-sm font-medium leading-5 text-text-secondary">
          {error}
        </p>
      ) : null}
      <button
        className="inline-flex h-10 items-center justify-center gap-2 rounded-md border border-border bg-surface px-4 text-sm font-medium leading-5 text-text-primary shadow-sm hover:bg-surface-secondary disabled:cursor-not-allowed disabled:opacity-50"
        disabled={isLoading}
        onClick={() => { void handleResearch(); }}
        type="button"
      >
        {isLoading ? (
          <>
            <svg
              aria-hidden="true"
              className="size-4 animate-spin"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              />
              <path
                className="opacity-75"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                fill="currentColor"
              />
            </svg>
            Researching company…
          </>
        ) : (
          "Research Company"
        )}
      </button>
      {isLoading ? (
        <p className="text-xs font-medium leading-4 text-text-muted">
          Browsing the company website. This takes about 30–60 seconds.
        </p>
      ) : null}
    </div>
  );
}
