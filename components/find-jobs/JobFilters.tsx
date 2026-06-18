import type { ReactElement } from "react";
import Link from "next/link";

import type { JobsQuery } from "@/lib/jobs-data";

type JobFiltersProps = {
  query: JobsQuery;
};

export function JobFilters({ query }: JobFiltersProps): ReactElement {
  return (
    <form
      action="/find-jobs"
      className="flex flex-col gap-4 rounded-xl border border-border bg-surface p-4 shadow-sm md:flex-row md:items-center md:justify-between"
    >
      {query.runId ? <input name="runId" type="hidden" value={query.runId} /> : null}
      <label className="flex h-11 min-w-0 flex-1 items-center gap-3 text-text-muted">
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
          defaultValue={query.search}
          name="search"
          placeholder="Filter by company or role..."
          type="text"
        />
      </label>
      <div className="hidden h-11 w-px bg-border md:block" />
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <label className="relative">
          <span className="sr-only">Match filter</span>
          <select
            className="h-11 appearance-none rounded-md border border-border bg-surface px-4 pr-10 text-sm font-medium leading-5 text-text-primary shadow-sm outline-none hover:bg-surface-secondary focus:border-accent focus:ring-1 focus:ring-accent sm:min-w-40"
            defaultValue={query.match}
            name="match"
          >
            <option value="all">All Matches</option>
            <option value="high">High Match</option>
            <option value="low">Low Match</option>
          </select>
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute right-4 top-1/2 size-4 -translate-y-1/2 text-text-secondary"
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            viewBox="0 0 24 24"
          >
            <path d="m6 9 6 6 6-6" />
          </svg>
        </label>
        <label className="relative">
          <span className="sr-only">Sort jobs</span>
          <select
            className="h-11 appearance-none rounded-md border border-border bg-surface px-4 pr-10 text-sm font-medium leading-5 text-text-primary shadow-sm outline-none hover:bg-surface-secondary focus:border-accent focus:ring-1 focus:ring-accent sm:min-w-44"
            defaultValue={query.sort}
            name="sort"
          >
            <option value="match">Match Score</option>
            <option value="newest">Newest</option>
            <option value="oldest">Oldest</option>
          </select>
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute right-4 top-1/2 size-4 -translate-y-1/2 text-text-secondary"
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            viewBox="0 0 24 24"
          >
            <path d="m6 9 6 6 6-6" />
          </svg>
        </label>
        <button
          className="inline-flex h-11 items-center justify-center rounded-md border border-border bg-surface px-4 text-sm font-medium leading-5 text-text-primary shadow-sm hover:bg-surface-secondary"
          type="submit"
        >
          Apply
        </button>
        <Link
          className="inline-flex h-11 items-center justify-center rounded-md border border-border bg-surface px-4 text-sm font-medium leading-5 text-text-secondary shadow-sm hover:bg-surface-secondary"
          href="/find-jobs"
        >
          Reset
        </Link>
      </div>
    </form>
  );
}
