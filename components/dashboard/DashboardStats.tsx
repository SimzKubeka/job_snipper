import type { ReactElement } from "react";

import type { DashboardStatsData } from "@/lib/dashboard-jobs";

type DashboardStatsProps = {
  stats: DashboardStatsData;
};

type StatCard = {
  label: string;
  value: string;
  note: string;
};

export function DashboardStats({ stats }: DashboardStatsProps): ReactElement {
  const cards: StatCard[] = [
    {
      label: "Jobs in Pipeline",
      value: String(stats.pipelineCount),
      note: "Accepted roles ready for follow-up.",
    },
    {
      label: "Avg. Match Rate",
      value: `${stats.averageMatchRate}%`,
      note: "Average across accepted jobs.",
    },
    {
      label: "Companies Researched",
      value: String(stats.researchedCount),
      note: "Accepted jobs with research dossiers.",
    },
    {
      label: "Applications Sent",
      value: String(stats.applicationsSentCount),
      note: "Jobs marked applied or beyond.",
    },
  ];

  return (
    <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      {cards.map((stat) => (
        <article className="rounded-xl border border-border bg-surface p-6 shadow-sm" key={stat.label}>
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm font-medium leading-5 text-text-secondary">{stat.label}</p>
              <p className="mt-2 text-3xl font-semibold leading-9 text-text-primary">
                {stat.value}
              </p>
            </div>
            <span className="rounded-sm bg-success-lightest px-2 py-0.5 text-xs font-medium leading-4 text-success-darker">
              Live
            </span>
          </div>
          <p className="mt-3 text-xs font-medium leading-4 text-text-muted">
            {stat.note}
          </p>
        </article>
      ))}
    </section>
  );
}
