"use client";

import type { FormEvent, ReactElement } from "react";
import { useState } from "react";
import { useRouter } from "next/navigation";

type FindJobsResponse = {
  success: boolean;
  data?: {
    runId: string;
    jobsFound: number;
    strongMatches: number;
    message: string;
  };
  error?: string;
};

export function SearchControls(): ReactElement {
  const router = useRouter();
  const [jobTitle, setJobTitle] = useState("");
  const [location, setLocation] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();

    if (!jobTitle.trim()) {
      setSuccessMessage("");
      setErrorMessage("Enter a job title before searching.");
      return;
    }

    setSearchingState(true);
    setSuccessMessage("");
    setErrorMessage("");

    try {
      const response = await fetch("/api/agent/find", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jobTitle: jobTitle.trim(),
          location: location.trim(),
        }),
      });
      const result = (await response.json()) as FindJobsResponse;

      if (!response.ok || !result.success) {
        setErrorMessage(result.error ?? "Job search failed. Please try again.");
        return;
      }

      setSuccessMessage(result.data?.message ?? "Job search completed.");
      if (result.data?.runId) {
        router.push(`/find-jobs?runId=${encodeURIComponent(result.data.runId)}`);
      } else {
        router.refresh();
      }
    } catch (error) {
      console.error("[SearchControls]", error);
      setErrorMessage("Job search failed. Please try again.");
    } finally {
      setSearchingState(false);
    }
  }

  function setSearchingState(nextState: boolean): void {
    setIsSearching(nextState);
    window.dispatchEvent(
      new CustomEvent("find-jobs-searching", {
        detail: { isSearching: nextState },
      }),
    );
  }

  return (
    <section className="rounded-xl border border-border bg-surface p-6 shadow-sm">
      <form className="grid gap-5 lg:grid-cols-[1fr_1fr_auto] lg:items-end" onSubmit={handleSubmit}>
        <label className="flex flex-col gap-2">
          <span className="text-xs font-semibold uppercase leading-4 text-text-secondary">
            Job Title
          </span>
          <span className="flex h-11 items-center gap-3 rounded-xl border border-border bg-surface px-4 text-sm font-medium text-text-muted shadow-sm">
            <svg
              aria-hidden="true"
              className="size-5 shrink-0"
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              viewBox="0 0 24 24"
            >
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.3-4.3" />
            </svg>
            <input
              className="h-full min-w-0 flex-1 bg-transparent text-base font-medium leading-6 text-text-primary outline-none placeholder:text-text-muted"
              disabled={isSearching}
              onChange={(event) => setJobTitle(event.target.value)}
              placeholder="Frontend Engineer"
              type="text"
              value={jobTitle}
            />
          </span>
        </label>
        <label className="flex flex-col gap-2">
          <span className="text-xs font-semibold uppercase leading-4 text-text-secondary">
            Location
          </span>
          <input
            className="h-11 rounded-xl border border-border bg-surface px-4 text-base font-medium leading-6 text-text-primary shadow-sm outline-none placeholder:text-text-muted focus:border-accent focus:ring-1 focus:ring-accent"
            disabled={isSearching}
            onChange={(event) => setLocation(event.target.value)}
            placeholder="Remote, Cape Town..."
            type="text"
            value={location}
          />
        </label>
        <button
          className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-accent px-7 text-base font-medium leading-6 text-accent-foreground shadow-sm hover:bg-accent-dark disabled:cursor-not-allowed disabled:opacity-60"
          disabled={isSearching}
          type="submit"
        >
          <svg
            aria-hidden="true"
            className="size-5 shrink-0"
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            viewBox="0 0 24 24"
          >
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.3-4.3" />
          </svg>
          {isSearching ? "Searching..." : "Find Jobs"}
        </button>
      </form>
      {successMessage ? (
        <div className="mt-5 flex items-center gap-3 rounded-md border border-success-light bg-success-lightest px-4 py-3 text-sm font-semibold leading-5 text-success-foreground">
          <svg
            aria-hidden="true"
            className="size-5 shrink-0"
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            viewBox="0 0 24 24"
          >
            <path d="M13 5v4" />
            <path d="M13 15v4" />
            <path d="M5 13h4" />
            <path d="M15 13h4" />
            <path d="m6 6 3 3" />
            <path d="m15 15 3 3" />
            <path d="m18 6-3 3" />
            <path d="m9 15-3 3" />
          </svg>
          {successMessage}
        </div>
      ) : null}
      {errorMessage ? (
        <div className="mt-5 rounded-md border border-error/20 bg-surface px-4 py-3 text-sm font-semibold leading-5 text-error">
          {errorMessage}
        </div>
      ) : null}
    </section>
  );
}
