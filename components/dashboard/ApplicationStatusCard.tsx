"use client";

import type { ChangeEvent, ReactElement } from "react";
import { useState, useTransition } from "react";

import type { ApplicationStage } from "@/actions/jobs";
import { updateApplicationStage } from "@/actions/jobs";

type ApplicationStatusCardProps = {
  jobId: string;
  stage: ApplicationStage;
  title: string;
};

const PIPELINE_STAGES: { label: string; value: ApplicationStage }[] = [
  { label: "Accepted", value: "accepted" },
  { label: "Researched", value: "researched" },
  { label: "Applied", value: "applied" },
  { label: "Interviewing", value: "interviewing" },
  { label: "Closed", value: "closed" },
];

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

function isApplicationStage(value: string): value is ApplicationStage {
  return PIPELINE_STAGES.some((stage) => stage.value === value);
}

export function ApplicationStatusCard({
  jobId,
  stage,
  title,
}: ApplicationStatusCardProps): ReactElement {
  const [optimisticStage, setOptimisticStage] = useState<ApplicationStage>(stage);
  const [message, setMessage] = useState("");
  const [isPending, startTransition] = useTransition();

  function handleStageChange(event: ChangeEvent<HTMLSelectElement>): void {
    const nextStage = event.target.value;

    if (!isApplicationStage(nextStage)) {
      return;
    }

    setOptimisticStage(nextStage);
    setMessage("");
    startTransition(async () => {
      const result = await updateApplicationStage(jobId, nextStage);
      setMessage(result.success ? "Status updated." : result.message);
    });
  }

  return (
    <section className="rounded-xl border border-border bg-surface p-6 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-base font-semibold leading-6 text-text-primary">
            Application Status
          </h2>
          <p className="mt-2 text-sm font-medium leading-5 text-text-secondary">
            Track this role through the application pipeline.
          </p>
        </div>
        <span
          className={`rounded-full px-2 py-0.5 text-xs font-medium leading-4 ${getStageBadgeClass(optimisticStage)}`}
        >
          {getStageLabel(optimisticStage)}
        </span>
      </div>

      <label className="mt-5 block">
        <span className="text-xs font-semibold uppercase leading-4 text-text-secondary">
          Pipeline stage
        </span>
        <select
          aria-label={`Update status for ${title}`}
          className="mt-2 h-11 w-full rounded-md border border-border bg-surface px-4 text-sm font-medium leading-5 text-text-primary shadow-sm outline-none focus:border-accent focus:ring-1 focus:ring-accent disabled:cursor-not-allowed disabled:opacity-60"
          disabled={isPending}
          onChange={handleStageChange}
          value={optimisticStage}
        >
          {PIPELINE_STAGES.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </select>
      </label>

      {message ? (
        <p
          className={`mt-3 text-sm font-medium leading-5 ${
            message === "Status updated." ? "text-success-foreground" : "text-error"
          }`}
        >
          {message}
        </p>
      ) : null}
    </section>
  );
}
