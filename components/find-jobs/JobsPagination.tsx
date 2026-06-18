import type { ReactElement } from "react";
import Link from "next/link";

import type { JobsPaginationMeta } from "@/components/find-jobs/jobTypes";
import { buildJobsPageHref, type JobsQuery } from "@/lib/jobs-data";

type JobsPaginationProps = {
  meta: JobsPaginationMeta;
  query: JobsQuery;
};

export function JobsPagination({ meta, query }: JobsPaginationProps): ReactElement {
  const firstResult = meta.totalResults === 0 ? 0 : (meta.currentPage - 1) * meta.pageSize + 1;
  const lastResult = Math.min(meta.currentPage * meta.pageSize, meta.totalResults);
  const previousPage = Math.max(1, meta.currentPage - 1);
  const nextPage = Math.min(meta.totalPages, meta.currentPage + 1);
  const pages = getVisiblePages(meta.currentPage, meta.totalPages);

  return (
    <div className="flex flex-col gap-4 rounded-b-xl border border-border bg-surface px-8 py-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
      <p className="text-sm font-medium leading-5 text-text-secondary">
        Showing <span className="text-text-primary">{firstResult}</span> to{" "}
        <span className="text-text-primary">{lastResult}</span> of{" "}
        <span className="font-semibold text-text-primary">{meta.totalResults}</span> results
      </p>
      <div className="flex flex-wrap items-center gap-2">
        <Link
          aria-disabled={meta.currentPage === 1}
          className={`h-10 rounded-md border border-border bg-surface px-4 py-2.5 text-sm font-medium leading-5 shadow-sm ${
            meta.currentPage === 1
              ? "pointer-events-none text-text-muted"
              : "text-text-dark hover:bg-surface-secondary"
          }`}
          href={buildJobsPageHref(query, previousPage)}
        >
          Previous
        </Link>
        {pages.map((page) => (
          <Link
            className={
              page === meta.currentPage
                ? "flex size-10 items-center justify-center rounded-md border border-accent-light bg-accent-muted text-sm font-medium leading-5 text-accent shadow-sm"
                : "flex size-10 items-center justify-center rounded-md border border-border bg-surface text-sm font-medium leading-5 text-text-dark shadow-sm hover:bg-surface-secondary"
            }
            href={buildJobsPageHref(query, page)}
            key={page}
          >
            {page}
          </Link>
        ))}
        <Link
          aria-disabled={meta.currentPage >= meta.totalPages}
          className={`h-10 rounded-md border border-border bg-surface px-4 py-2.5 text-sm font-medium leading-5 shadow-sm ${
            meta.currentPage >= meta.totalPages
              ? "pointer-events-none text-text-muted"
              : "text-text-dark hover:bg-surface-secondary"
          }`}
          href={buildJobsPageHref(query, nextPage)}
        >
          Next
        </Link>
      </div>
    </div>
  );
}

function getVisiblePages(currentPage: number, totalPages: number): number[] {
  if (totalPages <= 1) {
    return [1];
  }

  const start = Math.max(1, Math.min(currentPage - 1, totalPages - 2));
  const end = Math.min(totalPages, start + 2);
  const pages: number[] = [];

  for (let page = start; page <= end; page += 1) {
    pages.push(page);
  }

  return pages;
}
