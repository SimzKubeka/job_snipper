import type { ReactElement } from "react";
import { redirect } from "next/navigation";

import { JobFilters } from "@/components/find-jobs/JobFilters";
import { JobsPagination } from "@/components/find-jobs/JobsPagination";
import { JobsTable } from "@/components/find-jobs/JobsTable";
import { SearchControls } from "@/components/find-jobs/SearchControls";
import { AppNavbar } from "@/components/layout/AppNavbar";
import { createInsforgeServer } from "@/lib/insforge-server";
import { getJobsForUser, JOBS_PAGE_SIZE, parseJobsQuery } from "@/lib/jobs-data";

type FindJobsPageProps = {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

export default async function FindJobsPage({ searchParams }: FindJobsPageProps): Promise<ReactElement> {
  const params = (await searchParams) ?? {};
  const query = parseJobsQuery(params);
  const insforge = await createInsforgeServer();
  const {
    data: { user },
    error: userError,
  } = await insforge.auth.getCurrentUser();

  if (userError || !user) {
    redirect("/login?next=/find-jobs");
  }

  const { jobs, currentPage, totalResults } = await getJobsForUser(insforge, user.id, query);
  const totalPages = Math.max(1, Math.ceil(totalResults / JOBS_PAGE_SIZE));

  return (
    <main className="min-h-screen bg-background text-text-primary">
      <AppNavbar activePath="find-jobs" />
      <section className="mx-auto max-w-[1440px] p-8">
        <div className="space-y-6">
          <SearchControls />
          <JobFilters query={query} />
          <div>
            <JobsTable jobs={jobs} />
            <JobsPagination
              meta={{
                currentPage,
                pageSize: JOBS_PAGE_SIZE,
                totalPages,
                totalResults,
              }}
              query={query}
            />
          </div>
        </div>
      </section>
    </main>
  );
}
