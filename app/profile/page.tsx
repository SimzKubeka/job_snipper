import type { ReactElement } from "react";

import { AppNavbar } from "@/components/layout/AppNavbar";

export default function ProfilePage(): ReactElement {
  return (
    <main className="min-h-screen bg-background text-text-primary">
      <AppNavbar activePath="profile" />
      <section className="mx-auto max-w-[1440px] p-8">
        <div className="rounded-xl border border-border bg-surface p-6 shadow-sm">
          <h1 className="text-base font-semibold leading-6 text-text-primary">Profile</h1>
          <p className="mt-2 text-sm font-medium leading-6 text-text-secondary">
            Profile setup starts after the foundation features are complete.
          </p>
        </div>
      </section>
    </main>
  );
}
