import Image from "next/image";
import Link from "next/link";
import type { ReactElement } from "react";

import { createInsforgeServer } from "@/lib/insforge-server";

type Feature = {
  title: string;
  description: string;
};

const features: Feature[] = [
  {
    title: "Find jobs that actually fit",
    description:
      "Search by title and location or paste a job link. Get matched roles you can quickly scan.",
  },
  {
    title: "Know the Company Before You Apply",
    description:
      "Stop guessing what a company is about. JobPilot browses their site and gives you everything you need to apply with confidence.",
  },
  {
    title: "Keep track of every application",
    description:
      "Keep a clear view of every job you've found, tailored. Your activity and progress all stay in one simple place.",
  },
];

const matchFeatures: Feature[] = [
  {
    title: "Understand your match score",
    description:
      "See how your profile lines up with each role before you apply. Get a clear breakdown of what fits and what's missing.",
  },
  {
    title: "AI-Powered Job Matching",
    description:
      "Stop guessing which jobs are worth applying to. JobPilot scores every role against your actual skills so you focus on the ones that matter.",
  },
  {
    title: "Focus on the right roles",
    description:
      "Filter out low fit jobs and stay on the ones that actually matter. Spend less time sorting and more time applying.",
  },
];

type AuthLinkProps = {
  href: string;
};

function Header({ href }: AuthLinkProps): ReactElement {
  return (
    <header className="border-b border-border bg-surface">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-6">
        <Link href="/" className="flex items-center gap-2" aria-label="JobPilot home">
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
        <Link
          href={href}
          className="rounded-md bg-text-slate px-4 py-2 text-sm font-medium text-accent-foreground shadow-sm hover:bg-overlay"
        >
          Start for free
        </Link>
      </div>
    </header>
  );
}

function HeroCta({ href }: AuthLinkProps): ReactElement {
  return (
    <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
      <Link
        href={href}
        className="rounded-md bg-text-slate px-6 py-3 text-sm font-medium text-accent-foreground shadow-sm hover:bg-overlay"
      >
        Get Started <span aria-hidden="true">&gt;</span>
      </Link>
      <Link
        href="/find-jobs"
        className="rounded-md border border-border bg-surface px-6 py-3 text-sm font-medium text-text-primary shadow-sm hover:bg-surface-secondary"
      >
        Find Your First Match
      </Link>
    </div>
  );
}

function Hero({ href }: AuthLinkProps): ReactElement {
  return (
    <section className="landing-glow border-b border-border px-6 py-16 text-center sm:py-20">
      <div className="mx-auto max-w-4xl">
        <h1 className="text-4xl font-semibold leading-tight text-text-black sm:text-5xl lg:text-6xl">
          Job hunting is hard.
          <br />
          Your tools shouldn&apos;t be.
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-sm font-medium leading-6 text-text-secondary sm:text-base">
          Stop applying blind. JobPilot finds the jobs, researches the companies, and
          gives you everything you need to stand out.
        </p>
        <div className="mt-8">
          <HeroCta href={href} />
        </div>
      </div>
    </section>
  );
}

function DashboardPreview(): ReactElement {
  return (
    <section className="border-b border-border bg-surface-tertiary px-6 py-12">
      <div className="mx-auto max-w-[1120px] overflow-hidden rounded-xl bg-surface shadow-xl ring-1 ring-border">
        <Image
          src="/images/dashboard-demo.png"
          alt="JobPilot dashboard preview showing job stats, activity, and analytics"
          width={1440}
          height={780}
          className="h-auto w-full"
          priority
        />
      </div>
    </section>
  );
}

function JobsTablePreview(): ReactElement {
  return (
    <div className="w-full max-w-xl overflow-hidden rounded-xl bg-surface shadow-lg ring-1 ring-border">
      <Image
        src="/images/jobs-lists.png"
        alt="Job matches table with companies, scores, salaries, and sources"
        width={745}
        height={522}
        className="h-auto w-full"
      />
    </div>
  );
}

function AgentLogPreview(): ReactElement {
  return (
    <div className="w-full max-w-xl overflow-hidden rounded-xl bg-surface shadow-lg ring-1 ring-border">
      <Image
        src="/images/agnet-log.png"
        alt="Agent log showing job search and application preparation steps"
        width={745}
        height={522}
        className="h-auto w-full"
      />
    </div>
  );
}

function ManageSearchSection(): ReactElement {
  return (
    <section className="grid border-b border-border bg-surface md:grid-cols-2">
      <div className="landing-grid px-6 py-16 md:px-16 lg:px-20">
        <div className="mx-auto max-w-lg md:mx-0">
          <h2 className="text-3xl font-semibold leading-tight text-text-slate sm:text-4xl">
            Manage Your Job
            <br />
            Search With Ease
          </h2>
        </div>
        <div className="mx-auto mt-12 max-w-lg divide-y divide-border border-l border-accent md:mx-0">
          {features.map((feature) => (
            <div key={feature.title} className="py-7 pl-6">
              <h3 className="text-base font-semibold leading-6 text-text-primary">
                {feature.title}
              </h3>
              <p className="mt-3 text-sm font-medium leading-6 text-text-secondary">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
      <div className="flex items-center justify-center bg-surface-muted px-6 py-16 md:px-12">
        <JobsTablePreview />
      </div>
    </section>
  );
}

function ConfidenceSection(): ReactElement {
  return (
    <section className="grid border-b border-border bg-surface md:grid-cols-2">
      <div className="order-2 flex items-center justify-center bg-surface-muted px-6 py-16 md:order-1 md:px-12">
        <AgentLogPreview />
      </div>
      <div className="landing-grid order-1 px-6 py-16 md:order-2 md:px-16 lg:px-20">
        <div className="mx-auto max-w-lg md:mx-0">
          <h2 className="text-3xl font-semibold leading-tight text-text-slate sm:text-4xl">
            Apply With More
            <br />
            Confidence, Every Time
          </h2>
        </div>
        <div className="mx-auto mt-12 max-w-lg divide-y divide-border border-l border-success md:mx-0">
          {matchFeatures.map((feature) => (
            <div key={feature.title} className="py-7 pl-6">
              <h3 className="text-base font-semibold leading-6 text-text-primary">
                {feature.title}
              </h3>
              <p className="mt-3 text-sm font-medium leading-6 text-text-secondary">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Testimonial(): ReactElement {
  return (
    <section className="landing-stripes border-b border-border bg-surface px-6 py-24 text-center">
      <p className="text-xs font-semibold uppercase tracking-wider text-accent">
        Success Stories
      </p>
      <blockquote className="mx-auto mt-8 max-w-3xl text-2xl font-semibold leading-10 text-text-darker sm:text-3xl">
        &quot;I used to spend my evenings copy-pasting resumes. Now I open my
        dashboard to see interviews waiting. It feels like cheating. Had 3
        offers on the table simultaneously.&quot;
      </blockquote>
      <div className="mt-8 flex items-center justify-center gap-3">
        <Image
          src="/images/user-icon.png"
          alt=""
          width={42}
          height={42}
          className="rounded-full"
        />
        <div className="text-left">
          <p className="text-sm font-semibold text-text-primary">Tom Wilson</p>
          <p className="text-xs font-medium text-text-muted">Junior Developer</p>
        </div>
      </div>
    </section>
  );
}

function BottomCta({ href }: AuthLinkProps): ReactElement {
  return (
    <section className="landing-glow border-b border-border px-6 py-20 text-center sm:py-24">
      <div className="mx-auto max-w-4xl">
        <h2 className="text-4xl font-semibold leading-tight text-text-black sm:text-5xl">
          Your next job search can feel a
          <br className="hidden sm:block" /> lot less overwhelming
        </h2>
        <p className="mx-auto mt-6 max-w-2xl text-sm font-medium leading-6 text-text-secondary">
          Set up your profile, upload your resume, and start finding matches in
          minutes.
        </p>
        <div className="mt-8">
          <HeroCta href={href} />
        </div>
      </div>
    </section>
  );
}

function Footer(): ReactElement {
  return (
    <footer className="bg-surface px-6 py-12">
      <div className="mx-auto flex max-w-[1440px] flex-col items-center justify-between gap-8 sm:flex-row">
        <Image
          src="/logo.png"
          alt="JobPilot"
          width={496}
          height={168}
          className="h-auto w-[106px]"
        />
        <nav className="flex flex-wrap items-center justify-center gap-8 text-sm font-medium text-text-secondary">
          <Link href="/dashboard" className="hover:text-accent">
            Dashboard
          </Link>
          <Link href="/privacy" className="hover:text-accent">
            Privacy Policy
          </Link>
          <Link href="/terms" className="hover:text-accent">
            Terms &amp; Condition
          </Link>
        </nav>
      </div>
    </footer>
  );
}

export default async function Home(): Promise<ReactElement> {
  const insforge = await createInsforgeServer();
  const {
    data: { user },
  } = await insforge.auth.getCurrentUser();
  const authHref = user ? "/dashboard" : "/login";

  return (
    <main className="min-h-screen bg-background text-text-primary">
      <div className="mx-auto max-w-[1440px] overflow-hidden bg-surface shadow-sm">
        <Header href={authHref} />
        <Hero href={authHref} />
        <DashboardPreview />
        <ManageSearchSection />
        <ConfidenceSection />
        <Testimonial />
        <BottomCta href={authHref} />
        <Footer />
      </div>
    </main>
  );
}
