import type { ReactElement } from "react";

import { AppNavbar } from "@/components/layout/AppNavbar";

export default function FindJobsPage(): ReactElement {
  return (
    <main className="min-h-screen bg-background text-text-primary">
      <AppNavbar activePath="find-jobs" />
      <section className="mx-auto max-w-[1440px] p-8">
        <div className="rounded-xl border border-border bg-surface p-6 shadow-sm">
          <h1 className="text-base font-semibold leading-6 text-text-primary">
            Find Jobs
          </h1>
          <p className="mt-2 text-sm font-medium leading-6 text-text-secondary">
            Job discovery controls will be added in the Find Jobs phase.
          </p>
        </div>
      </section>
    </main>
  );
}
