"use client";

import type { KeyboardEvent, ReactElement } from "react";
import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";

import { acceptJobAction } from "@/actions/jobs";
import type { JobListItem } from "@/components/find-jobs/jobTypes";

type JobsTableProps = {
  jobs: JobListItem[];
};

function getScoreColorClass(score: number): string {
  if (score >= 90) {
    return "bg-success";
  }

  if (score >= 80) {
    return "bg-info-medium";
  }

  return "bg-warning";
}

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

export function JobsTable({ jobs }: JobsTableProps): ReactElement {
  const [selectedJob, setSelectedJob] = useState<JobListItem | null>(null);
  const [isSearching, setIsSearching] = useState(false);

  useEffect(() => {
    function handleSearchState(event: Event): void {
      if (event instanceof CustomEvent && typeof event.detail?.isSearching === "boolean") {
        setIsSearching(event.detail.isSearching);
      }
    }

    window.addEventListener("find-jobs-searching", handleSearchState);
    return () => window.removeEventListener("find-jobs-searching", handleSearchState);
  }, []);

  function handleJobKeyDown(event: KeyboardEvent<HTMLButtonElement>, job: JobListItem): void {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      setSelectedJob(job);
    }
  }

  return (
    <>
      <section className="overflow-hidden rounded-t-xl border-x border-t border-border bg-surface shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] border-collapse text-left">
            <thead className="bg-surface-secondary">
              <tr className="border-b border-border">
                <th className="px-12 py-5 text-xs font-semibold uppercase tracking-normal text-text-secondary">
                  Company
                </th>
                <th className="px-8 py-5 text-xs font-semibold uppercase tracking-normal text-text-secondary">
                  Role
                </th>
                <th className="px-8 py-5 text-xs font-semibold uppercase tracking-normal text-text-secondary">
                  Match Score
                </th>
                <th className="px-8 py-5 text-xs font-semibold uppercase tracking-normal text-text-secondary">
                  Salary Est.
                </th>
                <th className="px-8 py-5 text-xs font-semibold uppercase tracking-normal text-text-secondary">
                  Source
                </th>
                <th className="px-8 py-5 text-xs font-semibold uppercase tracking-normal text-text-secondary">
                  Date Found
                </th>
              </tr>
            </thead>
            <tbody>
              {isSearching ? (
                <tr>
                  <td className="px-12 py-12 text-center" colSpan={6}>
                    <div className="mx-auto flex max-w-md flex-col items-center gap-3">
                      <span className="size-8 animate-spin rounded-full border-2 border-border border-t-accent" />
                      <p className="text-sm font-semibold leading-5 text-text-primary">
                        Searching Adzuna
                      </p>
                      <p className="text-sm font-medium leading-5 text-text-secondary">
                        Scoring jobs against your profile...
                      </p>
                    </div>
                  </td>
                </tr>
              ) : jobs.length > 0 ? (
              jobs.map((job) => (
                <tr
                  className="border-b border-border last:border-b-0 hover:bg-surface-secondary"
                  key={job.id}
                >
                  <td className="px-12 py-5">
                    <div className="flex items-center gap-4">
                      <span className="flex size-10 items-center justify-center rounded-md border border-border bg-surface-secondary text-text-secondary shadow-sm">
                        <svg
                          aria-hidden="true"
                          className="size-5"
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
                          <path d="M9 15v.01" />
                          <path d="M16 13v.01" />
                          <path d="M16 16v.01" />
                        </svg>
                      </span>
                      <span className="text-sm font-semibold leading-5 text-text-primary">
                        {job.company}
                      </span>
                    </div>
                  </td>
                  <td className="px-8 py-5">
                    <button
                      className="text-left text-sm font-medium leading-5 text-text-dark hover:text-accent"
                      onClick={() => setSelectedJob(job)}
                      onKeyDown={(event) => handleJobKeyDown(event, job)}
                      type="button"
                    >
                      {job.role}
                      {job.status === "accepted" ? (
                        <span className="ml-3 rounded-full bg-success-lightest px-2 py-0.5 text-xs font-medium leading-4 text-success-foreground">
                          Accepted
                        </span>
                      ) : null}
                    </button>
                  </td>
                  <td className="px-8 py-5">
                    <div className="flex items-center gap-3">
                      <div className="h-1 w-32 overflow-hidden rounded-full bg-border-light">
                        <div
                          className={`h-full rounded-full ${getScoreColorClass(job.matchScore)} ${getScoreWidthClass(job.matchScore)}`}
                        />
                      </div>
                      <span className="text-sm font-semibold leading-5 text-text-dark">
                        {job.matchScore}%
                      </span>
                    </div>
                  </td>
                  <td className="px-8 py-5 text-sm font-medium leading-5 text-text-secondary">
                    {job.salary ?? "Not listed"}
                  </td>
                  <td className="px-8 py-5">
                    <span className="rounded-full bg-surface-secondary px-2 py-0.5 text-xs font-medium leading-4 text-text-secondary">
                      {job.source}
                    </span>
                  </td>
                  <td className="px-8 py-5 text-sm font-medium leading-5 text-text-secondary">
                    {job.dateFound}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td className="px-12 py-12 text-center" colSpan={6}>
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
                        <circle cx="11" cy="11" r="8" />
                        <path d="m21 21-4.3-4.3" />
                      </svg>
                    </span>
                    <p className="text-sm font-semibold leading-5 text-text-primary">
                      No jobs selected
                    </p>
                    <p className="text-sm font-medium leading-5 text-text-secondary">
                      Run a search above to load a fresh results table.
                    </p>
                  </div>
                </td>
              </tr>
            )}
            </tbody>
          </table>
        </div>
        <div className="border-t border-border bg-surface px-8 py-3 text-xs font-medium leading-4 text-text-muted">
          Jobs by Adzuna
        </div>
      </section>
      {selectedJob ? (
        <JobPreviewModal
          job={selectedJob}
          key={selectedJob.id}
          onClose={() => setSelectedJob(null)}
        />
      ) : null}
    </>
  );
}

type JobPreviewModalProps = {
  job: JobListItem;
  onClose: () => void;
};

function JobPreviewModal({ job, onClose }: JobPreviewModalProps): ReactElement | null {
  const router = useRouter();
  const [actionMessage, setActionMessage] = useState("");
  const [localStatus, setLocalStatus] = useState(job.status);
  const [isPending, startTransition] = useTransition();

  function handleAccept(): void {
    if (localStatus === "accepted") {
      return;
    }

    startTransition(async () => {
      const result = await acceptJobAction(job.id);
      setActionMessage(result.message);

      if (result.success) {
        setLocalStatus("accepted");
        router.refresh();
      }
    });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button
        aria-label="Close job details"
        className="absolute inset-0 bg-overlay/70"
        onClick={onClose}
        type="button"
      />
      <section className="relative z-10 max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-md border border-border bg-surface p-6 shadow-xl">
        <div className="flex flex-col gap-4 border-b border-border pb-5 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-xs font-semibold uppercase leading-4 text-text-secondary">
                {job.company}
              </p>
              {localStatus === "accepted" ? (
                <span className="rounded-full bg-success-lightest px-2 py-0.5 text-xs font-medium leading-4 text-success-foreground">
                  Accepted
                </span>
              ) : null}
            </div>
            <h2 className="mt-2 text-xl font-semibold leading-7 text-text-primary">
              {job.role}
            </h2>
            <p className="mt-2 text-sm font-medium leading-5 text-text-secondary">
              {job.location || "Location not listed"} - {job.jobType} - {job.salary ?? "Salary not listed"}
            </p>
          </div>
          <button
            className="flex size-8 shrink-0 items-center justify-center rounded-md border border-border bg-surface text-text-secondary shadow-sm hover:bg-surface-secondary"
            onClick={onClose}
            type="button"
          >
            <span className="sr-only">Close</span>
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
              <path d="M18 6 6 18" />
              <path d="m6 6 12 12" />
            </svg>
          </button>
        </div>

        <div className="grid gap-4 border-b border-border py-5 sm:grid-cols-3">
          <InfoTile label="Match Score" value={`${job.matchScore}%`} />
          <InfoTile label="Date Found" value={job.dateFound} />
          <InfoTile label="Source" value={job.source} />
        </div>

        <div className="space-y-5 py-5">
          <section>
            <h3 className="text-base font-semibold leading-6 text-text-primary">
              AI Match Reasoning
            </h3>
            <p className="mt-2 text-sm font-medium leading-6 text-text-secondary">
              {job.matchReason || "No match reasoning was returned for this job."}
            </p>
          </section>

          <section className="grid gap-4 md:grid-cols-2">
            <SkillGroup
              emptyLabel="No matched skills returned"
              label="Matched skills"
              skills={job.matchedSkills}
              type="matched"
            />
            <SkillGroup
              emptyLabel="No missing skills returned"
              label="Missing skills"
              skills={job.missingSkills}
              type="missing"
            />
          </section>

          <section>
            <h3 className="text-base font-semibold leading-6 text-text-primary">
              Role Description
            </h3>
            <p className="mt-2 whitespace-pre-line text-sm font-medium leading-6 text-text-secondary">
              {job.aboutRole || "No role description was returned for this job."}
            </p>
          </section>
        </div>

        {actionMessage ? (
          <p
            className={`rounded-md border px-4 py-3 text-sm font-semibold leading-5 ${
              localStatus === "accepted"
                ? "border-success bg-success-lightest text-success-foreground"
                : "border-error/20 bg-surface text-error"
            }`}
          >
            {actionMessage}
          </p>
        ) : null}

        <div className="mt-5 flex flex-col gap-3 border-t border-border pt-5 sm:flex-row sm:items-center sm:justify-between">
          {job.applyUrl ? (
            <a
              className="inline-flex h-11 items-center justify-center rounded-md border border-border bg-surface px-4 text-sm font-medium leading-5 text-text-primary shadow-sm hover:bg-surface-secondary"
              href={job.applyUrl}
              rel="noreferrer"
              target="_blank"
            >
              View Job Post
            </a>
          ) : (
            <span className="text-sm font-medium leading-5 text-text-muted">
              No external job link available
            </span>
          )}
          <button
            className="inline-flex h-11 items-center justify-center rounded-md border border-accent bg-accent px-5 text-sm font-semibold leading-5 text-accent-foreground shadow-sm hover:bg-accent-dark disabled:cursor-not-allowed disabled:opacity-60"
            disabled={isPending || localStatus === "accepted"}
            onClick={handleAccept}
            type="button"
          >
            {localStatus === "accepted" ? "Added to Dashboard" : isPending ? "Adding..." : "Add to Dashboard"}
          </button>
        </div>
      </section>
    </div>
  );
}

function InfoTile({ label, value }: { label: string; value: string }): ReactElement {
  return (
    <div className="rounded-md border border-border bg-surface-secondary px-4 py-3">
      <p className="text-xs font-semibold uppercase leading-4 text-text-secondary">{label}</p>
      <p className="mt-1 text-sm font-semibold leading-5 text-text-primary">{value}</p>
    </div>
  );
}

function SkillGroup({
  emptyLabel,
  label,
  skills,
  type,
}: {
  emptyLabel: string;
  label: string;
  skills: string[];
  type: "matched" | "missing";
}): ReactElement {
  return (
    <div>
      <h3 className="text-base font-semibold leading-6 text-text-primary">{label}</h3>
      <div className="mt-3 flex flex-wrap gap-2">
        {skills.length > 0 ? (
          skills.map((skill) => (
            <span
              className={
                type === "matched"
                  ? "rounded-full bg-success-lightest px-2 py-0.5 text-xs font-medium leading-4 text-success-foreground"
                  : "rounded-full bg-accent-muted px-2 py-0.5 text-xs font-medium leading-4 text-accent"
              }
              key={skill}
            >
              {skill}
            </span>
          ))
        ) : (
          <span className="text-sm font-medium leading-5 text-text-muted">{emptyLabel}</span>
        )}
      </div>
    </div>
  );
}
