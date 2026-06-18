import type { ReactElement } from "react";
import { redirect } from "next/navigation";

import { AcceptedJobsTable } from "@/components/dashboard/AcceptedJobsTable";
import { DashboardCharts } from "@/components/dashboard/DashboardCharts";
import { DashboardStats } from "@/components/dashboard/DashboardStats";
import { ManualJobInput } from "@/components/dashboard/ManualJobInput";
import { RecentActivityCard } from "@/components/dashboard/RecentActivityCard";
import { AppNavbar } from "@/components/layout/AppNavbar";
import { ProfileAttentionBanner } from "@/components/profile/ProfileAttentionBanner";
import {
  getAcceptedDashboardJobs,
  getDashboardChartsData,
  getDashboardStats,
  getRecentDashboardActivity,
} from "@/lib/dashboard-jobs";
import { createInsforgeServer } from "@/lib/insforge-server";
import { getProfileCompletion } from "@/lib/profile-completion";
import { normalizeProfileRow } from "@/lib/profile-data";

export default async function DashboardPage(): Promise<ReactElement> {
  const insforge = await createInsforgeServer();
  const {
    data: { user },
    error,
  } = await insforge.auth.getCurrentUser();

  if (error || !user) {
    redirect("/login?next=/dashboard");
  }

  const acceptedJobs = await getAcceptedDashboardJobs(insforge, user.id);
  const recentActivity = await getRecentDashboardActivity(insforge, user.id);
  const stats = getDashboardStats(acceptedJobs);
  const charts = getDashboardChartsData(acceptedJobs);
  const { data: profileRow, error: profileError } = await insforge.database
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  if (profileError) {
    console.error("[dashboard/page] load profile", profileError);
  }

  const profile = normalizeProfileRow(profileRow, user.id, user.email ?? "");
  const completion = getProfileCompletion(profile);

  return (
    <main className="min-h-screen bg-background text-text-primary">
      <AppNavbar activePath="dashboard" />
      <section className="mx-auto max-w-[1440px] p-8">
        <div className="space-y-6">
          {!completion.isComplete ? (
            <ProfileAttentionBanner
              completionPercentage={completion.percentage}
              missingFields={completion.missingFields}
            />
          ) : null}
          <DashboardStats stats={stats} />
          <ManualJobInput />
          <AcceptedJobsTable jobs={acceptedJobs} />
          <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
            <DashboardCharts data={charts} />
            <RecentActivityCard activities={recentActivity} />
          </div>
        </div>
      </section>
    </main>
  );
}
