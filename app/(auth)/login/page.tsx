import { redirect } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import type { ReactElement } from "react";

import { OAuthButtons } from "@/components/auth/OAuthButtons";
import { createInsforgeServer } from "@/lib/insforge-server";

export default async function LoginPage(): Promise<ReactElement> {
  const insforge = await createInsforgeServer();
  const {
    data: { user },
  } = await insforge.auth.getCurrentUser();

  if (user) {
    redirect("/dashboard");
  }

  return (
    <main className="min-h-screen bg-background text-text-primary">
      <div className="mx-auto flex min-h-screen max-w-[1440px] flex-col overflow-hidden bg-surface shadow-sm">
        <header className="border-b border-border bg-surface">
          <div className="flex h-16 items-center justify-between px-6">
            <Link href="/" aria-label="JobPilot home">
              <Image
                src="/logo.png"
                alt=""
                width={496}
                height={168}
                className="h-auto w-[106px]"
                priority
              />
            </Link>
            <nav className="hidden items-center gap-8 text-sm font-medium text-text-dark md:flex">
              <Link href="/" className="hover:text-accent">
                Home
              </Link>
              <Link href="/dashboard" className="hover:text-accent">
                Dashboard
              </Link>
              <Link href="/find-jobs" className="hover:text-accent">
                Find Jobs
              </Link>
              <Link href="/profile" className="hover:text-accent">
                Profile
              </Link>
            </nav>
          </div>
        </header>

        <section className="landing-glow grid flex-1 border-b border-border md:grid-cols-[minmax(0,0.88fr)_minmax(0,1.12fr)]">
          <div className="flex items-center justify-center px-6 py-16 md:px-16 lg:px-20">
            <div className="w-full max-w-md rounded-xl border border-border bg-surface p-6 shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-wider text-accent">
                Welcome back
              </p>
              <h1 className="mt-4 text-3xl font-semibold leading-10 text-text-black">
                Sign in to keep your job search moving.
              </h1>
              <p className="mt-4 text-sm font-medium leading-6 text-text-secondary">
                Continue with your Google or GitHub account and jump straight
                back into your dashboard.
              </p>
              <div className="mt-8">
                <OAuthButtons />
              </div>
            </div>
          </div>

          <div className="landing-grid flex items-center justify-center border-t border-border bg-surface-muted px-6 py-12 md:border-l md:border-t-0 md:px-12">
            <div className="w-full max-w-2xl">
              <div className="overflow-hidden rounded-xl bg-surface shadow-xl ring-1 ring-border">
                <Image
                  src="/images/dashboard-demo.png"
                  alt="JobPilot dashboard preview"
                  width={1440}
                  height={780}
                  className="h-auto w-full"
                  priority
                />
              </div>
              <div className="mt-6 grid gap-3 sm:grid-cols-3">
                {["Find strong matches", "Research companies", "Track progress"].map(
                  (item) => (
                    <div
                      key={item}
                      className="rounded-md border border-border bg-surface px-3 py-2 text-center text-xs font-medium text-text-secondary shadow-sm"
                    >
                      {item}
                    </div>
                  ),
                )}
              </div>
            </div>
          </div>
        </section>

        <footer className="bg-surface px-6 py-8">
          <div className="flex flex-col items-center justify-between gap-6 sm:flex-row">
            <p className="text-xs font-medium text-text-muted">
              JobPilot keeps your profile, matches, and research in one focused workspace.
            </p>
            <nav className="flex items-center gap-6 text-sm font-medium text-text-secondary">
              <Link href="/" className="hover:text-accent">
                Home
              </Link>
              <Link href="/privacy" className="hover:text-accent">
                Privacy
              </Link>
              <Link href="/terms" className="hover:text-accent">
                Terms
              </Link>
            </nav>
          </div>
        </footer>
      </div>
    </main>
  );
}
