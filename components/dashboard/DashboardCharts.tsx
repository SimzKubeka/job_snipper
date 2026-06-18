"use client";

import type { ReactElement } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  XAxis,
  YAxis,
} from "recharts";

import type { DashboardChartBar, DashboardChartsData } from "@/lib/dashboard-jobs";

type Props = {
  data: DashboardChartsData;
};

type ChartCardProps = {
  title: string;
  description: string;
  data: DashboardChartBar[];
  chartType: "pipeline" | "match";
};

const MATCH_COLORS: Record<string, string> = {
  "50-60%": "var(--color-warning)",
  "60-70%": "var(--color-warning)",
  "70-80%": "var(--color-success)",
  "80-90%": "var(--color-success)",
  "90-100%": "var(--color-success)",
};

export function DashboardCharts({ data }: Props): ReactElement {
  return (
    <section className="grid gap-6 lg:grid-cols-2">
      <ChartCard
        title="Pipeline by Stage"
        description="Count of jobs by application status."
        data={data.pipelineByStage}
        chartType="pipeline"
      />
      <ChartCard
        title="Match Score Distribution"
        description="Accepted jobs grouped by match range."
        data={data.matchScoreDistribution}
        chartType="match"
      />
    </section>
  );
}

function ChartCard({
  title,
  description,
  data,
  chartType,
}: ChartCardProps): ReactElement {
  const hasData = data.some((item) => item.value > 0);

  return (
    <article className="rounded-xl border border-border bg-surface p-6 shadow-sm">
      <h2 className="text-base font-semibold leading-6 text-text-primary">{title}</h2>
      <p className="mt-1 text-sm font-medium leading-5 text-text-secondary">
        {description}
      </p>

      {hasData ? (
        <div className="mt-8 h-56">
          <BarChart
            accessibilityLayer
            className="h-full w-full"
            data={data}
            margin={{ top: 18, right: 4, bottom: 0, left: -28 }}
            responsive
          >
            <CartesianGrid
              stroke="var(--color-border)"
              strokeDasharray="4 4"
              vertical={false}
            />
            <XAxis
              axisLine={false}
              dataKey="label"
              interval={0}
              tick={{ fill: "var(--color-text-muted)", fontSize: 12, fontWeight: 500 }}
              tickLine={false}
            />
            <YAxis
              allowDecimals={false}
              axisLine={false}
              tick={{ fill: "var(--color-text-muted)", fontSize: 12, fontWeight: 500 }}
              tickLine={false}
            />
            <Bar
              dataKey="value"
              fill="var(--color-accent)"
              maxBarSize={56}
              radius={[4, 4, 0, 0]}
            >
              <LabelList
                dataKey="value"
                fill="var(--color-text-primary)"
                fontSize={12}
                fontWeight={600}
                position="top"
              />
              {data.map((item) => (
                <Cell fill={getBarColor(chartType, item.label)} key={item.label} />
              ))}
            </Bar>
          </BarChart>
        </div>
      ) : (
        <div className="mt-8 rounded-md border border-border bg-surface-secondary px-4 py-10 text-center">
          <p className="text-sm font-medium leading-5 text-text-secondary">
            No accepted jobs yet.
          </p>
          <p className="mt-1 text-xs font-medium leading-4 text-text-muted">
            Add jobs to your dashboard to populate this chart.
          </p>
        </div>
      )}
    </article>
  );
}

function getBarColor(chartType: "pipeline" | "match", label: string): string {
  if (chartType === "pipeline") {
    return "var(--color-accent)";
  }

  return MATCH_COLORS[label] ?? "var(--color-success)";
}
