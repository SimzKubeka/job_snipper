"use client";

import type { ReactElement } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import type { ApplicationStage } from "@/actions/jobs";
import type { DashboardJobSummary } from "@/lib/dashboard-jobs";

type AcceptedJobsTableProps = {
  jobs: DashboardJobSummary[];
};

const PIPELINE_STAGES: { label: string; value: ApplicationStage }[] = [
  { label: "Accepted", value: "accepted" },
  { label: "Researched", value: "researched" },
  { label: "Applied", value: "applied" },
  { label: "Interviewing", value: "interviewing" },
  { label: "Closed", value: "closed" },
];

function getScoreWidthClass(score: number): string {
  if (score >= 95) return "w-[95%]";
  if (score >= 90) return "w-[90%]";
  if (score >= 85) return "w-[85%]";
  if (score >= 80) return "w-[80%]";
  if (score >= 75) return "w-[75%]";
  if (score >= 70) return "w-[70%]";
  if (score >= 65) return "w-[65%]";
  if (score >= 60) return "w-[60%]";
  if (score >= 50) return "w-[50%]";

  return "w-[40%]";
}

function getScoreColorClass(score: number): string {
  if (score >= 90) {
    return "bg-success";
  }

  if (score >= 80) {
    return "bg-info-medium";
  }

  return "bg-warning";
}

function getStageLabel(stage: ApplicationStage): string {
  return PIPELINE_STAGES.find((item) => item.value === stage)?.label ?? "Accepted";
}

function getStageBadgeClass(stage: ApplicationStage): string {
  if (stage === "closed") {
    return "bg-surface-muted text-text-secondary";
  }

  if (stage === "interviewing") {
    return "bg-accent-muted text-accent";
  }

  if (stage === "applied") {
    return "bg-info-lightest text-info-foreground";
  }

  if (stage === "researched") {
    return "bg-success-lightest text-success-foreground";
  }

  return "bg-surface-secondary text-text-secondary";
}

export function AcceptedJobsTable({ jobs }: AcceptedJobsTableProps): ReactElement {
  const router = useRouter();

  return (
    <section className="overflow-hidden rounded-xl border border-border bg-surface shadow-sm">
      <div className="flex flex-col gap-2 border-b border-border px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-semibold leading-6 text-text-primary">
            Accepted Jobs
          </h2>
          <p className="mt-1 text-sm font-medium leading-5 text-text-secondary">
            A clean pipeline overview. Open a job to manage research, docs, and status.
          </p>
        </div>
        <span className="self-start rounded-full bg-success-lightest px-2 py-0.5 text-xs font-medium leading-4 text-success-foreground sm:self-center">
          {jobs.length} in pipeline
        </span>
      </div>

      {jobs.length > 0 ? (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] border-collapse text-left">
            <thead className="bg-surface-secondary">
              <tr className="border-b border-border">
                {["Company", "Role", "Match Score", "Status", "Actions"].map(
                  (heading) => (
                    <th
                      className="px-6 py-4 text-xs font-semibold uppercase tracking-normal text-text-secondary"
                      key={heading}
                    >
                      {heading}
                    </th>
                  ),
                )}
              </tr>
            </thead>
            <tbody>
              {jobs.map((job) => (
                <AcceptedJobRow
                  job={job}
                  key={job.id}
                  onOpen={() => router.push(`/dashboard/jobs/${job.id}`)}
                />
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="px-6 py-12 text-center">
          <div className="mx-auto flex max-w-md flex-col items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-md border border-border bg-surface-secondary text-text-secondary shadow-sm">
              <svg
                aria-hidden="true"
                className="size-5"
                fill="none"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                viewBox="0 0 24 24"
              >
                <path d="M20 6 9 17l-5-5" />
              </svg>
            </span>
            <p className="text-sm font-semibold leading-5 text-text-primary">
              No jobs yet
            </p>
            <p className="text-sm font-medium leading-5 text-text-secondary">
              Find and accept jobs to track them here.
            </p>
            <Link
              className="inline-flex h-10 items-center justify-center rounded-md border border-accent bg-accent px-4 text-sm font-semibold leading-5 text-accent-foreground shadow-sm hover:bg-accent-dark"
              href="/find-jobs"
            >
              Find Jobs
            </Link>
          </div>
        </div>
      )}
    </section>
  );
}

type AcceptedJobRowProps = {
  job: DashboardJobSummary;
  onOpen: () => void;
};

function AcceptedJobRow({ job, onOpen }: AcceptedJobRowProps): ReactElement {
  return (
    <tr
      className="cursor-pointer border-b border-border last:border-b-0 hover:bg-surface-secondary"
      onClick={onOpen}
    >
      <td className="px-6 py-4">
        <div className="flex items-center gap-3">
          <span className="flex size-9 items-center justify-center rounded-md border border-border bg-surface-secondary text-text-secondary shadow-sm">
            <svg
              aria-hidden="true"
              className="size-4"
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="1.8"
              viewBox="0 0 24 24"
            >
              <path d="M3 21h18" />
              <path d="M5 21V7l8-4v18" />
              <path d="M19 21V11l-6-3" />
              <path d="M9 9v.01" />
              <path d="M9 12v.01" />
              <path d="M16 13v.01" />
            </svg>
          </span>
          <div>
            <p className="text-sm font-semibold leading-5 text-text-primary">{job.company}</p>
            <p className="text-xs font-medium leading-4 text-text-secondary">{job.location}</p>
          </div>
        </div>
      </td>
      <td className="px-6 py-4 text-sm font-medium leading-5 text-text-dark">
        {job.title}
      </td>
      <td className="px-6 py-4">
        <div className="flex items-center gap-3">
          <div className="h-1 w-28 overflow-hidden rounded-full bg-border-light">
            <div
              className={`h-full rounded-full ${getScoreColorClass(job.matchScore)} ${getScoreWidthClass(job.matchScore)}`}
            />
          </div>
          <span className="text-sm font-semibold leading-5 text-text-dark">
            {job.matchScore}%
          </span>
        </div>
      </td>
      <td className="px-6 py-4">
        <span
          className={`rounded-full px-2 py-0.5 text-xs font-medium leading-4 ${getStageBadgeClass(job.applicationStage)}`}
        >
          {getStageLabel(job.applicationStage)}
        </span>
      </td>
      <td className="px-6 py-4">
        <Link
          className="inline-flex h-9 items-center justify-center rounded-md border border-accent bg-accent px-3 text-sm font-semibold leading-5 text-accent-foreground shadow-sm hover:bg-accent-dark"
          href={`/dashboard/jobs/${job.id}`}
          onClick={(event) => event.stopPropagation()}
        >
          View
        </Link>
      </td>
    </tr>
  );
}
