"use client";

import type { ReactElement } from "react";
import { useState } from "react";

type ProfileAttentionBannerProps = {
  completionPercentage: number;
  missingFields: string[];
};

export function ProfileAttentionBanner({
  completionPercentage,
  missingFields,
}: ProfileAttentionBannerProps): ReactElement {
  const [isDismissed, setIsDismissed] = useState(false);
  const isComplete = missingFields.length === 0;
  const ringOffset = 100 - completionPercentage;

  if (isComplete && isDismissed) {
    return <></>;
  }

  if (isComplete) {
    return (
      <section className="rounded-xl border border-success/20 bg-surface px-5 py-4 shadow-sm">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <span className="flex size-6 items-center justify-center rounded-full border border-success text-xs font-semibold leading-none text-success">
              OK
            </span>
            <div>
              <h1 className="text-base font-semibold leading-6 text-text-primary">Profile complete</h1>
              <p className="text-sm font-medium leading-5 text-text-secondary">
                Ready for matching, research, and resume generation.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setIsDismissed(true)}
            className="self-start rounded-md px-3 py-2 text-sm font-semibold leading-5 text-text-secondary hover:bg-surface-secondary sm:self-center"
            aria-label="Dismiss profile complete banner"
          >
            x
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="rounded-xl border border-error/20 bg-surface p-8 shadow-sm">
      <div className="flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span
              className={`flex size-4 items-center justify-center rounded-full border text-xs font-semibold leading-none ${
                "border-error text-error"
              }`}
            >
              !
            </span>
            <h1 className="text-xl font-semibold leading-7 text-text-primary">
              Profile needs attention
            </h1>
          </div>
          <p className="mt-3 max-w-[460px] text-sm font-medium leading-5 text-text-secondary">
            Complete the missing fields to improve your chance of getting tailored matches and generating quality resumes.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            {missingFields.map((field) => (
              <span
                key={field}
                className="rounded-sm bg-error/10 px-2 py-1 text-xs font-semibold leading-4 text-error"
              >
                {field}
              </span>
            ))}
          </div>
        </div>
        <div className="relative flex size-32 shrink-0 items-center justify-center rounded-full">
          <svg className="absolute inset-0 size-32 -rotate-90" viewBox="0 0 36 36" aria-hidden="true">
            <circle
              cx="18"
              cy="18"
              fill="none"
              r="15.5"
              stroke="var(--color-border-light)"
              strokeWidth="3"
            />
            <circle
              cx="18"
              cy="18"
              fill="none"
              r="15.5"
              stroke="var(--color-error)"
              strokeDasharray="100"
              strokeDashoffset={ringOffset}
              strokeLinecap="round"
              strokeWidth="3"
            />
          </svg>
          <div className="flex size-24 items-center justify-center rounded-full bg-surface text-3xl font-semibold leading-9 text-text-primary">
            {completionPercentage}%
          </div>
        </div>
      </div>
    </section>
  );
}
