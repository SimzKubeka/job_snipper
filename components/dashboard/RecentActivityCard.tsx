import type { ReactElement } from "react";

import type { RecentActivityItem, RecentActivityTone } from "@/lib/dashboard-jobs";

type RecentActivityCardProps = {
  activities: RecentActivityItem[];
};

function getDotClass(tone: RecentActivityTone): string {
  if (tone === "info") {
    return "bg-info";
  }

  if (tone === "warning") {
    return "bg-warning";
  }

  return "bg-success";
}

export function RecentActivityCard({ activities }: RecentActivityCardProps): ReactElement {
  return (
    <section className="rounded-xl border border-border bg-surface p-6 shadow-sm">
      <h2 className="text-base font-semibold leading-6 text-text-primary">Recent Activity</h2>
      {activities.length > 0 ? (
        <div className="mt-5 space-y-4">
          {activities.map((activity) => (
            <div className="flex items-start gap-3" key={activity.id}>
              <span className="mt-1 flex size-4 shrink-0 items-center justify-center rounded-full bg-surface-secondary">
                <span className={`size-2 rounded-full ${getDotClass(activity.tone)}`} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium leading-5 text-text-primary">
                  {activity.label}
                </p>
                <p className="mt-1 text-xs font-medium leading-4 text-text-muted">
                  {activity.time}
                </p>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="mt-5 rounded-md border border-border bg-surface-secondary px-4 py-5">
          <p className="text-sm font-medium leading-5 text-text-secondary">
            No activity yet. Find and accept jobs to start building your timeline.
          </p>
        </div>
      )}
    </section>
  );
}
