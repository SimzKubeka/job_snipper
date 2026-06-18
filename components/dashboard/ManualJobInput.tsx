"use client";

import type { ReactElement } from "react";
import { useActionState, useEffect, useRef } from "react";

import { addManualJobByUrl } from "@/actions/jobs";
import type { ManualJobActionState } from "@/actions/jobs";

const INITIAL_STATE: ManualJobActionState = {
  success: false,
  message: "",
  fieldErrors: {},
};

export function ManualJobInput(): ReactElement {
  const formRef = useRef<HTMLFormElement>(null);
  const [state, formAction, isPending] = useActionState(addManualJobByUrl, INITIAL_STATE);

  useEffect(() => {
    if (state.success) {
      formRef.current?.reset();
    }
  }, [state.success]);

  return (
    <form
      action={formAction}
      className="rounded-xl border border-border bg-surface p-6 shadow-sm"
      ref={formRef}
    >
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
        <label className="block">
          <span className="text-xs font-semibold uppercase leading-4 text-text-secondary">
            Add job post
          </span>
          <span className="mt-2 flex h-11 items-center gap-3 rounded-md border border-border bg-surface px-4 text-text-muted shadow-sm">
            <svg
              aria-hidden="true"
              className="size-4 shrink-0"
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              viewBox="0 0 24 24"
            >
              <path d="M10 13a5 5 0 0 0 7.07 0l2.83-2.83a5 5 0 0 0-7.07-7.07L11.5 4.43" />
              <path d="M14 11a5 5 0 0 0-7.07 0L4.1 13.83a5 5 0 0 0 7.07 7.07l1.33-1.33" />
            </svg>
            <input
              className="min-w-0 flex-1 bg-transparent text-sm font-medium leading-5 text-text-primary outline-none placeholder:text-text-muted"
              disabled={isPending}
              name="jobUrl"
              placeholder="Paste a job post URL to track manually..."
              type="url"
            />
          </span>
          {state.fieldErrors.jobUrl ? (
            <span className="mt-2 block text-xs font-medium leading-4 text-error">
              {state.fieldErrors.jobUrl}
            </span>
          ) : null}
        </label>
        <button
          className="inline-flex h-11 items-center justify-center rounded-md border border-accent bg-accent px-5 text-sm font-semibold leading-5 text-accent-foreground shadow-sm hover:bg-accent-dark disabled:cursor-not-allowed disabled:opacity-60"
          disabled={isPending}
          type="submit"
        >
          {isPending ? "Adding..." : "Add to Dashboard"}
        </button>
      </div>
      {state.message ? (
        <p
          className={`mt-3 text-sm font-medium leading-5 ${
            state.success ? "text-success-foreground" : "text-error"
          }`}
        >
          {state.message}
        </p>
      ) : null}
    </form>
  );
}
