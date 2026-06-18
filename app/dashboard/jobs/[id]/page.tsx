import type { ReactElement } from "react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { ApplicationStatusCard } from "@/components/dashboard/ApplicationStatusCard";
import { ResearchButton } from "@/components/dashboard/ResearchButton";
import { ResearchReportCard } from "@/components/dashboard/ResearchReportCard";
import { AppNavbar } from "@/components/layout/AppNavbar";
import type { DashboardJobDetails } from "@/lib/dashboard-jobs";
import { getAcceptedDashboardJobById } from "@/lib/dashboard-jobs";
import { createInsforgeServer } from "@/lib/insforge-server";

type DashboardJobPageProps = {
  params: Promise<{ id: string }>;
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

export default async function DashboardJobPage({
  params,
}: DashboardJobPageProps): Promise<ReactElement> {
  const { id } = await params;
  const insforge = await createInsforgeServer();
  const {
    data: { user },
    error,
  } = await insforge.auth.getCurrentUser();

  if (error || !user) {
    redirect(`/login?next=/dashboard/jobs/${id}`);
  }

  const job = await getAcceptedDashboardJobById(insforge, user.id, id);

  if (!job) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-background text-text-primary">
      <AppNavbar activePath="dashboard" />
      <section className="mx-auto max-w-360 p-8">
        <div className="space-y-6">
          <Link
            className="inline-flex h-10 items-center justify-center rounded-md border border-border bg-surface px-4 text-sm font-medium leading-5 text-text-primary shadow-sm hover:bg-surface-secondary"
            href="/dashboard"
          >
            Back to Dashboard
          </Link>

          <JobHeader job={job} />

          <section className="grid gap-4 md:grid-cols-4">
            <InfoCard label="Salary Est." value={job.salary ?? "Not listed"} />
            <InfoCard label="Location" value={job.location} />
            <InfoCard label="Job Type" value={job.jobType} />
            <InfoCard label="Date Found" value={job.foundAtLabel} />
          </section>

          <section className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
            <div className="space-y-6">
              <ContentCard title="AI Match Reasoning">
                <p className="text-sm font-medium leading-6 text-text-secondary">
                  {job.matchReason || "No match reasoning was returned for this job."}
                </p>
              </ContentCard>

              <ContentCard title="Required Skills vs Your Profile">
                <div className="grid gap-5 md:grid-cols-2">
                  <SkillGroup label="Matched skills" skills={job.matchedSkills} type="matched" />
                  <SkillGroup label="Missing skills" skills={job.missingSkills} type="missing" />
                </div>
              </ContentCard>

              <ContentCard title="Job Description">
                <div className="space-y-5">
                  <TextBlock value={job.aboutRole} fallback="No role description was returned for this job." />
                  <BulletSection items={job.responsibilities} title="Responsibilities" />
                  <BulletSection items={job.requirements} title="Requirements" />
                  <BulletSection items={job.niceToHave} title="Nice to have" />
                  <BulletSection items={job.benefits} title="Benefits" />
                  <TextSection title="About the company" value={job.aboutCompany} />
                </div>
              </ContentCard>
            </div>

            <aside className="space-y-6">
              <ApplicationStatusCard
                jobId={job.id}
                stage={job.applicationStage}
                title={job.title}
              />
              {job.researchPdfKey && job.researchPdfUrl ? (
                <ResearchReportCard company={job.company} jobId={job.id} />
              ) : (
                <CompanyResearchEmptyState jobId={job.id} />
              )}
              <ApplyCard applyUrl={job.applyUrl} />
            </aside>
          </section>
        </div>
      </section>
    </main>
  );
}

function JobHeader({ job }: { job: DashboardJobDetails }): ReactElement {
  return (
    <section className="rounded-xl border border-border bg-surface p-6 shadow-sm">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
        <div className="flex min-w-0 items-start gap-4">
          <span className="flex size-12 shrink-0 items-center justify-center rounded-md border border-border bg-surface-secondary text-text-secondary shadow-sm">
            <svg
              aria-hidden="true"
              className="size-6"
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
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase leading-4 text-text-secondary">
              {job.company}
            </p>
            <h1 className="mt-2 text-2xl font-semibold leading-8 text-text-primary">
              {job.title}
            </h1>
            <p className="mt-2 text-sm font-medium leading-5 text-text-secondary">
              {job.source} source
            </p>
          </div>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="rounded-md border border-border bg-surface-secondary px-4 py-3">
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
          </div>
          {job.applyUrl ? (
            <a
              className="inline-flex h-11 items-center justify-center rounded-md border border-border bg-surface px-4 text-sm font-medium leading-5 text-text-primary shadow-sm hover:bg-surface-secondary"
              href={job.applyUrl}
              rel="noreferrer"
              target="_blank"
            >
              View Job Post
            </a>
          ) : null}
        </div>
      </div>
    </section>
  );
}

function InfoCard({ label, value }: { label: string; value: string }): ReactElement {
  return (
    <div className="rounded-xl border border-border bg-surface p-5 shadow-sm">
      <p className="text-xs font-semibold uppercase leading-4 text-text-secondary">{label}</p>
      <p className="mt-2 text-sm font-semibold leading-5 text-text-primary">{value}</p>
    </div>
  );
}

function ContentCard({
  children,
  title,
}: {
  children: ReactElement;
  title: string;
}): ReactElement {
  return (
    <section className="rounded-xl border border-border bg-surface p-6 shadow-sm">
      <h2 className="text-base font-semibold leading-6 text-text-primary">{title}</h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}

function SkillGroup({
  label,
  skills,
  type,
}: {
  label: string;
  skills: string[];
  type: "matched" | "missing";
}): ReactElement {
  return (
    <div>
      <h3 className="text-sm font-semibold leading-5 text-text-primary">{label}</h3>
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
          <span className="text-sm font-medium leading-5 text-text-muted">None listed</span>
        )}
      </div>
    </div>
  );
}

function TextBlock({ fallback, value }: { fallback: string; value: string }): ReactElement {
  return (
    <p className="whitespace-pre-line text-sm font-medium leading-6 text-text-secondary">
      {value || fallback}
    </p>
  );
}

function TextSection({ title, value }: { title: string; value: string }): ReactElement | null {
  if (!value) {
    return null;
  }

  return (
    <section>
      <h3 className="text-sm font-semibold leading-5 text-text-primary">{title}</h3>
      <p className="mt-2 text-sm font-medium leading-6 text-text-secondary">{value}</p>
    </section>
  );
}

function BulletSection({ items, title }: { items: string[]; title: string }): ReactElement | null {
  if (items.length === 0) {
    return null;
  }

  return (
    <section>
      <h3 className="text-sm font-semibold leading-5 text-text-primary">{title}</h3>
      <ul className="mt-2 space-y-2">
        {items.map((item) => (
          <li className="text-sm font-medium leading-6 text-text-secondary" key={item}>
            {item}
          </li>
        ))}
      </ul>
    </section>
  );
}

function CompanyResearchEmptyState({ jobId }: { jobId: string }): ReactElement {
  return (
    <section className="rounded-xl border border-border bg-surface p-6 shadow-sm">
      <h2 className="text-base font-semibold leading-6 text-text-primary">Company Research</h2>
      <div className="mt-6 flex flex-col items-center gap-3 text-center">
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
          No research yet
        </p>
        <p className="text-sm font-medium leading-5 text-text-secondary">
          The agent will browse the company website and build a personalised dossier for this role.
        </p>
      </div>
      <ResearchButton jobId={jobId} />
    </section>
  );
}

function ApplyCard({ applyUrl }: { applyUrl: string }): ReactElement {
  return (
    <section className="rounded-xl border border-border bg-surface p-6 shadow-sm">
      <h2 className="text-base font-semibold leading-6 text-text-primary">Apply</h2>
      <p className="mt-2 text-sm font-medium leading-5 text-text-secondary">
        Open the external job post when you are ready to apply.
      </p>
      {applyUrl ? (
        <a
          className="mt-5 inline-flex h-11 w-full items-center justify-center rounded-md border border-accent bg-accent px-4 text-sm font-semibold leading-5 text-accent-foreground shadow-sm hover:bg-accent-dark"
          href={applyUrl}
          rel="noreferrer"
          target="_blank"
        >
          Apply Now
        </a>
      ) : (
        <p className="mt-5 rounded-md border border-border bg-surface-secondary px-4 py-3 text-sm font-medium leading-5 text-text-secondary">
          No external application link is available.
        </p>
      )}
    </section>
  );
}
