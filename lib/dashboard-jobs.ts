import type { InterviewPrepDossier } from "@/agent/research";
import type { ApplicationStage } from "@/actions/jobs";

export type { InterviewPrepDossier as CompanyDossier };
export type { InterviewPrepDossier };

export type DashboardJobSummary = {
  id: string;
  company: string;
  title: string;
  location: string;
  salary: string | null;
  jobType: string;
  matchScore: number;
  matchReason: string;
  matchedSkills: string[];
  missingSkills: string[];
  foundAtLabel: string;
  acceptedAtLabel: string;
  applicationStage: ApplicationStage;
  hasCompanyResearch: boolean;
  hasDocsReady: boolean;
};

export type DashboardStatsData = {
  pipelineCount: number;
  averageMatchRate: number;
  researchedCount: number;
  applicationsSentCount: number;
};

export type DashboardChartBar = {
  label: string;
  value: number;
};

export type DashboardChartsData = {
  pipelineByStage: DashboardChartBar[];
  matchScoreDistribution: DashboardChartBar[];
};

export type RecentActivityTone = "info" | "success" | "warning";

export type RecentActivityItem = {
  id: string;
  tone: RecentActivityTone;
  label: string;
  time: string;
  sortTime: number;
};

export type DashboardJobDetails = DashboardJobSummary & {
  applyUrl: string;
  source: "Search" | "URL";
  aboutRole: string;
  responsibilities: string[];
  requirements: string[];
  niceToHave: string[];
  benefits: string[];
  aboutCompany: string;
  companyResearch: InterviewPrepDossier | null;
  researchPdfKey: string | null;
  researchPdfUrl: string | null;
};

type JobRow = {
  id: string;
  company: string;
  title: string;
  location: string | null;
  salary: string | null;
  job_type: string | null;
  external_apply_url: string | null;
  source: string;
  about_role: string | null;
  responsibilities: string[];
  requirements: string[];
  nice_to_have: string[];
  benefits: string[];
  about_company: string | null;
  match_score: number;
  match_reason: string | null;
  matched_skills: string[];
  missing_skills: string[];
  found_at: string;
  accepted_at: string | null;
  application_stage: string | null;
  application_stage_changed_at: string | null;
  company_researched_at: string | null;
  company_research: unknown;
  research_pdf_key: string | null;
  research_pdf_url: string | null;
};

type AgentRunRow = {
  id: string;
  status: string;
  job_title_searched: string;
  jobs_found: number;
  started_at: string;
  completed_at: string | null;
};

type DashboardJobsClient = {
  database: {
    from(table: "jobs"): {
      select(columns: string): DashboardJobsQueryBuilder;
    };
    from(table: "agent_runs"): {
      select(columns: string): DashboardAgentRunsQueryBuilder;
    };
  };
};

type DashboardJobsQueryBuilder = {
  eq(column: string, value: string): DashboardJobsQueryBuilder;
  limit(count: number): DashboardJobsQueryBuilder;
  order(
    column: "found_at" | "accepted_at" | "application_stage_changed_at" | "company_researched_at",
    options: { ascending: boolean; nullsFirst?: boolean },
  ): Promise<{ data: unknown; error: unknown }>;
  maybeSingle(): Promise<{ data: unknown; error: unknown }>;
};

type DashboardAgentRunsQueryBuilder = {
  eq(column: string, value: string): DashboardAgentRunsQueryBuilder;
  limit(count: number): DashboardAgentRunsQueryBuilder;
  order(
    column: "started_at" | "completed_at",
    options: { ascending: boolean; nullsFirst?: boolean },
  ): Promise<{ data: unknown; error: unknown }>;
};

const JOB_SUMMARY_COLUMNS =
  "id, company, title, location, salary, job_type, match_score, match_reason, matched_skills, missing_skills, found_at, accepted_at, application_stage, application_stage_changed_at, company_researched_at, company_research, research_pdf_key, research_pdf_url";

const JOB_DETAIL_COLUMNS =
  "id, company, title, location, salary, job_type, external_apply_url, source, about_role, responsibilities, requirements, nice_to_have, benefits, about_company, match_score, match_reason, matched_skills, missing_skills, found_at, accepted_at, application_stage, application_stage_changed_at, company_researched_at, company_research, research_pdf_key, research_pdf_url";

const RECENT_ACTIVITY_JOB_COLUMNS =
  "id, company, title, location, salary, job_type, match_score, match_reason, matched_skills, missing_skills, found_at, accepted_at, application_stage, application_stage_changed_at, company_researched_at, company_research, research_pdf_key, research_pdf_url";

const RECENT_ACTIVITY_RUN_COLUMNS =
  "id, status, job_title_searched, jobs_found, started_at, completed_at";

const RECENT_ACTIVITY_LIMIT = 8;

export async function getAcceptedDashboardJobs(
  insforge: unknown,
  userId: string,
): Promise<DashboardJobSummary[]> {
  // InsForge's fluent query types are intentionally narrowed at this boundary.
  const client = insforge as DashboardJobsClient;
  const { data, error } = await client.database
    .from("jobs")
    .select(JOB_SUMMARY_COLUMNS)
    .eq("user_id", userId)
    .eq("status", "accepted")
    .order("found_at", { ascending: false });

  if (error) {
    console.error("[dashboard-jobs] load accepted jobs", error);
    return [];
  }

  return normalizeRows(data).map(mapRowToSummary);
}

export async function getAcceptedDashboardJobById(
  insforge: unknown,
  userId: string,
  jobId: string,
): Promise<DashboardJobDetails | null> {
  // InsForge's fluent query types are intentionally narrowed at this boundary.
  const client = insforge as DashboardJobsClient;
  const { data, error } = await client.database
    .from("jobs")
    .select(JOB_DETAIL_COLUMNS)
    .eq("id", jobId)
    .eq("user_id", userId)
    .eq("status", "accepted")
    .maybeSingle();

  if (error) {
    console.error("[dashboard-jobs] load accepted job", error);
    return null;
  }

  const rows = normalizeRows(data ? [data] : []);
  const row = rows[0];

  if (!row) {
    return null;
  }

  return {
    ...mapRowToSummary(row),
    applyUrl: row.external_apply_url ?? "",
    source: row.source === "url" ? "URL" : "Search",
    aboutRole: row.about_role ?? "",
    responsibilities: row.responsibilities,
    requirements: row.requirements,
    niceToHave: row.nice_to_have,
    benefits: row.benefits,
    aboutCompany: row.about_company ?? "",
    companyResearch: normalizePrepDossier(row.company_research),
    researchPdfKey: row.research_pdf_key,
    researchPdfUrl: row.research_pdf_url,
  };
}

function mapRowToSummary(row: JobRow): DashboardJobSummary {
  return {
    id: row.id,
    company: row.company,
    title: row.title,
    location: row.location ?? "Location not listed",
    salary: row.salary,
    jobType: formatJobType(row.job_type),
    matchScore: row.match_score,
    matchReason: row.match_reason ?? "",
    matchedSkills: row.matched_skills,
    missingSkills: row.missing_skills,
    foundAtLabel: formatDate(row.found_at),
    acceptedAtLabel: formatDate(row.accepted_at ?? row.found_at),
    applicationStage: normalizeStage(row.application_stage),
    hasCompanyResearch: hasResearch(row.company_research),
    hasDocsReady: false,
  };
}

export function getDashboardStats(jobs: DashboardJobSummary[]): DashboardStatsData {
  const pipelineCount = jobs.length;
  const totalMatchScore = jobs.reduce((total, job) => total + job.matchScore, 0);
  const averageMatchRate = pipelineCount > 0 ? Math.round(totalMatchScore / pipelineCount) : 0;
  const researchedCount = jobs.filter((job) => job.hasCompanyResearch).length;
  const applicationsSentCount = jobs.filter((job) =>
    job.applicationStage === "applied" ||
    job.applicationStage === "interviewing" ||
    job.applicationStage === "closed"
  ).length;

  return {
    pipelineCount,
    averageMatchRate,
    researchedCount,
    applicationsSentCount,
  };
}

export function getDashboardChartsData(jobs: DashboardJobSummary[]): DashboardChartsData {
  const stages: { label: string; value: import("@/actions/jobs").ApplicationStage }[] = [
    { label: "Accepted", value: "accepted" },
    { label: "Researched", value: "researched" },
    { label: "Applied", value: "applied" },
    { label: "Interviewing", value: "interviewing" },
    { label: "Closed", value: "closed" },
  ];

  const ranges = [
    { label: "50-60%", min: 50, max: 59 },
    { label: "60-70%", min: 60, max: 69 },
    { label: "70-80%", min: 70, max: 79 },
    { label: "80-90%", min: 80, max: 89 },
    { label: "90-100%", min: 90, max: 100 },
  ];

  return {
    pipelineByStage: stages.map((stage) => ({
      label: stage.label,
      value: jobs.filter((job) => job.applicationStage === stage.value).length,
    })),
    matchScoreDistribution: ranges.map((range) => ({
      label: range.label,
      value: jobs.filter(
        (job) => job.matchScore >= range.min && job.matchScore <= range.max,
      ).length,
    })),
  };
}

export async function getRecentDashboardActivity(
  insforge: unknown,
  userId: string,
): Promise<RecentActivityItem[]> {
  // InsForge's fluent query types are intentionally narrowed at this boundary.
  const client = insforge as DashboardJobsClient;
  const [runsResult, acceptedResult, researchedResult, statusResult] = await Promise.all([
    client.database
      .from("agent_runs")
      .select(RECENT_ACTIVITY_RUN_COLUMNS)
      .eq("user_id", userId)
      .eq("status", "completed")
      .limit(RECENT_ACTIVITY_LIMIT)
      .order("completed_at", { ascending: false, nullsFirst: false }),
    client.database
      .from("jobs")
      .select(RECENT_ACTIVITY_JOB_COLUMNS)
      .eq("user_id", userId)
      .eq("status", "accepted")
      .limit(RECENT_ACTIVITY_LIMIT)
      .order("accepted_at", { ascending: false, nullsFirst: false }),
    client.database
      .from("jobs")
      .select(RECENT_ACTIVITY_JOB_COLUMNS)
      .eq("user_id", userId)
      .eq("status", "accepted")
      .limit(RECENT_ACTIVITY_LIMIT)
      .order("company_researched_at", { ascending: false, nullsFirst: false }),
    client.database
      .from("jobs")
      .select(RECENT_ACTIVITY_JOB_COLUMNS)
      .eq("user_id", userId)
      .eq("status", "accepted")
      .limit(RECENT_ACTIVITY_LIMIT)
      .order("application_stage_changed_at", { ascending: false, nullsFirst: false }),
  ]);

  if (runsResult.error) {
    console.error("[dashboard-jobs] load activity runs", runsResult.error);
  }

  if (acceptedResult.error) {
    console.error("[dashboard-jobs] load accepted activity", acceptedResult.error);
  }

  if (researchedResult.error) {
    console.error("[dashboard-jobs] load researched activity", researchedResult.error);
  }

  if (statusResult.error) {
    console.error("[dashboard-jobs] load status activity", statusResult.error);
  }

  const activities = [
    ...normalizeAgentRuns(runsResult.data).flatMap(mapRunToActivity),
    ...normalizeRows(acceptedResult.data).flatMap(mapAcceptedJobToActivity),
    ...normalizeRows(researchedResult.data).flatMap(mapResearchedJobToActivity),
    ...normalizeRows(statusResult.data).flatMap(mapStatusJobToActivity),
  ];

  return dedupeActivities(activities)
    .sort((a, b) => b.sortTime - a.sortTime)
    .slice(0, RECENT_ACTIVITY_LIMIT);
}

function mapRunToActivity(run: AgentRunRow): RecentActivityItem[] {
  if (run.status !== "completed") {
    return [];
  }

  const timestamp = timestampValue(run.completed_at ?? run.started_at);

  if (timestamp === null) {
    return [];
  }

  const countLabel = `${run.jobs_found} ${run.jobs_found === 1 ? "job" : "jobs"}`;

  return [
    {
      id: `run-${run.id}`,
      tone: "info",
      label: `Found ${countLabel} for ${run.job_title_searched}`,
      time: formatRelativeTime(timestamp),
      sortTime: timestamp,
    },
  ];
}

function mapAcceptedJobToActivity(row: JobRow): RecentActivityItem[] {
  const timestamp = timestampValue(row.accepted_at);

  if (timestamp === null) {
    return [];
  }

  return [
    {
      id: `accepted-${row.id}`,
      tone: "success",
      label: `Added ${row.title} at ${row.company}`,
      time: formatRelativeTime(timestamp),
      sortTime: timestamp,
    },
  ];
}

function mapResearchedJobToActivity(row: JobRow): RecentActivityItem[] {
  if (!hasResearch(row.company_research)) {
    return [];
  }

  const timestamp = timestampValue(row.company_researched_at);

  if (timestamp === null) {
    return [];
  }

  return [
    {
      id: `researched-${row.id}`,
      tone: "info",
      label: `Researched ${row.company}`,
      time: formatRelativeTime(timestamp),
      sortTime: timestamp,
    },
  ];
}

function mapStatusJobToActivity(row: JobRow): RecentActivityItem[] {
  const timestamp = timestampValue(row.application_stage_changed_at);

  if (timestamp === null || row.application_stage === null) {
    return [];
  }

  const stage = normalizeStage(row.application_stage);

  return [
    {
      id: `stage-${row.id}-${stage}`,
      tone: "warning",
      label: `${row.company} moved to ${formatStageLabel(stage)}`,
      time: formatRelativeTime(timestamp),
      sortTime: timestamp,
    },
  ];
}

function dedupeActivities(activities: RecentActivityItem[]): RecentActivityItem[] {
  const seen = new Set<string>();

  return activities.filter((activity) => {
    if (seen.has(activity.id)) {
      return false;
    }

    seen.add(activity.id);
    return true;
  });
}

function normalizeStage(value: string | null): import("@/actions/jobs").ApplicationStage {
  if (
    value === "accepted" ||
    value === "researched" ||
    value === "applied" ||
    value === "interviewing" ||
    value === "closed"
  ) {
    return value;
  }

  if (value === "research" || value === "prepare") {
    return "researched";
  }

  return "accepted";
}

function hasResearch(value: unknown): boolean {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return false;
  }

  return Object.values(value).some((item) => {
    if (typeof item === "string") {
      return item.trim().length > 0;
    }

    if (Array.isArray(item)) {
      return item.length > 0;
    }

    return false;
  });
}

function normalizeRows(value: unknown): JobRow[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value.flatMap((item): JobRow[] => {
    if (!isRecord(item)) {
      return [];
    }

    const id = stringValue(item.id);
    const company = stringValue(item.company);
    const title = stringValue(item.title);
    const matchScore = numberValue(item.match_score);
    const foundAt = stringValue(item.found_at);

    if (!id || !company || !title || matchScore === null || !foundAt) {
      return [];
    }

    return [
      {
        id,
        company,
        title,
        location: nullableString(item.location),
        salary: nullableString(item.salary),
        job_type: nullableString(item.job_type),
        external_apply_url: nullableString(item.external_apply_url),
        source: stringValue(item.source),
        about_role: nullableString(item.about_role),
        responsibilities: stringArray(item.responsibilities),
        requirements: stringArray(item.requirements),
        nice_to_have: stringArray(item.nice_to_have),
        benefits: stringArray(item.benefits),
        about_company: nullableString(item.about_company),
        match_score: matchScore,
        match_reason: nullableString(item.match_reason),
        matched_skills: stringArray(item.matched_skills),
        missing_skills: stringArray(item.missing_skills),
        found_at: foundAt,
        accepted_at: nullableString(item.accepted_at),
        application_stage: nullableString(item.application_stage),
        application_stage_changed_at: nullableString(item.application_stage_changed_at),
        company_researched_at: nullableString(item.company_researched_at),
        company_research: item.company_research ?? null,
        research_pdf_key: nullableString(item.research_pdf_key),
        research_pdf_url: nullableString(item.research_pdf_url),
      },
    ];
  });
}

function normalizeAgentRuns(value: unknown): AgentRunRow[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value.flatMap((item): AgentRunRow[] => {
    if (!isRecord(item)) {
      return [];
    }

    const id = stringValue(item.id);
    const status = stringValue(item.status);
    const jobTitle = stringValue(item.job_title_searched);
    const startedAt = stringValue(item.started_at);
    const jobsFound = numberValue(item.jobs_found);

    if (!id || !status || !jobTitle || !startedAt || jobsFound === null) {
      return [];
    }

    return [
      {
        id,
        status,
        job_title_searched: jobTitle,
        jobs_found: jobsFound,
        started_at: startedAt,
        completed_at: nullableString(item.completed_at),
      },
    ];
  });
}

function normalizePrepDossier(value: unknown): InterviewPrepDossier | null {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return null;
  }

  const d = value as Record<string, unknown>;

  // Must have at least one meaningful field to consider it a valid dossier
  if (!d.companyOneLiner && !d.companyOverview && !d.roleWhatTheyWant) {
    return null;
  }

  function sa(v: unknown): string[] {
    if (!Array.isArray(v)) return [];
    return v.filter((x): x is string => typeof x === "string").map((x) => x.trim()).filter(Boolean);
  }
  function str(v: unknown): string { return typeof v === "string" ? v.trim() : ""; }

  const techRaw = d.techStack && typeof d.techStack === "object" && !Array.isArray(d.techStack)
    ? d.techStack as Record<string, unknown>
    : {};

  return {
    coreMessages: sa(d.coreMessages),
    companyOneLiner: str(d.companyOneLiner),
    companyOverview: str(d.companyOverview),
    companySignals: sa(d.companySignals),
    techStack: {
      frontend: sa(techRaw.frontend),
      backend: sa(techRaw.backend),
      infrastructure: sa(techRaw.infrastructure),
      tools: sa(techRaw.tools),
      whatThisReveals: str(techRaw.whatThisReveals),
    },
    culture: sa(d.culture),
    roleWhatTheyWant: str(d.roleWhatTheyWant),
    roleResponsibilities: sa(d.roleResponsibilities),
    roleSuccessAt6Months: str(d.roleSuccessAt6Months),
    fitMatrix: Array.isArray(d.fitMatrix)
      ? d.fitMatrix
          .filter((r): r is Record<string, unknown> => typeof r === "object" && r !== null)
          .map((r) => ({
            requirement: str(r.requirement),
            evidence: str(r.evidence),
            confidence: (r.confidence === "strong" || r.confidence === "partial" || r.confidence === "gap")
              ? r.confidence
              : "gap" as const,
          }))
      : [],
    yourEdge: sa(d.yourEdge),
    gapsToAddress: Array.isArray(d.gapsToAddress)
      ? d.gapsToAddress
          .filter((g): g is Record<string, unknown> => typeof g === "object" && g !== null)
          .map((g) => ({ skill: str(g.skill), framingStrategy: str(g.framingStrategy) }))
      : [],
    yourStory: str(d.yourStory),
    technicalQA: Array.isArray(d.technicalQA)
      ? d.technicalQA
          .filter((q): q is Record<string, unknown> => typeof q === "object" && q !== null)
          .map((q) => ({ question: str(q.question), answer: str(q.answer) }))
      : [],
    behaviouralQA: Array.isArray(d.behaviouralQA)
      ? d.behaviouralQA
          .filter((q): q is Record<string, unknown> => typeof q === "object" && q !== null)
          .map((q) => ({ question: str(q.question), answer: str(q.answer) }))
      : [],
    curveballs: Array.isArray(d.curveballs)
      ? d.curveballs
          .filter((q): q is Record<string, unknown> => typeof q === "object" && q !== null)
          .map((q) => ({ question: str(q.question), answer: str(q.answer) }))
      : [],
    questionsToAsk: Array.isArray(d.questionsToAsk)
      ? d.questionsToAsk
          .filter((q): q is Record<string, unknown> => typeof q === "object" && q !== null)
          .map((q) => ({ theme: str(q.theme), question: str(q.question) }))
      : [],
    improvementIdeas: sa(d.improvementIdeas),
    prepPlan: (d.prepPlan && typeof d.prepPlan === "object" && !Array.isArray(d.prepPlan))
      ? {
          tonight:         sa((d.prepPlan as Record<string, unknown>).tonight),
          tomorrowMorning: sa((d.prepPlan as Record<string, unknown>).tomorrowMorning),
          inTheRoom:       sa((d.prepPlan as Record<string, unknown>).inTheRoom),
        }
      : { tonight: [], tomorrowMorning: [], inTheRoom: [] },
    sources: sa(d.sources),
  };
}

function formatJobType(value: string | null): string {
  if (value === "parttime") {
    return "Part-time";
  }

  if (value === "contract") {
    return "Contract";
  }

  return "Full-time";
}

function formatDate(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Recently";
  }

  return new Intl.DateTimeFormat("en-ZA", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

function formatRelativeTime(timestamp: number): string {
  const diffMs = Date.now() - timestamp;
  const absMs = Math.abs(diffMs);
  const minute = 60 * 1000;
  const hour = 60 * minute;
  const day = 24 * hour;

  if (absMs < minute) {
    return "Just now";
  }

  if (absMs < hour) {
    const minutes = Math.round(absMs / minute);
    return `${minutes} min ago`;
  }

  if (absMs < day) {
    const hours = Math.round(absMs / hour);
    return `${hours} hr ago`;
  }

  if (absMs < day * 7) {
    const days = Math.round(absMs / day);
    return days === 1 ? "Yesterday" : `${days} days ago`;
  }

  return new Intl.DateTimeFormat("en-ZA", {
    day: "2-digit",
    month: "short",
  }).format(new Date(timestamp));
}

function formatStageLabel(stage: import("@/actions/jobs").ApplicationStage): string {
  if (stage === "interviewing") {
    return "Interviewing";
  }

  return `${stage.charAt(0).toUpperCase()}${stage.slice(1)}`;
}

function timestampValue(value: string | null): number | null {
  if (!value) {
    return null;
  }

  const timestamp = new Date(value).getTime();
  return Number.isNaN(timestamp) ? null : timestamp;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function stringValue(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function nullableString(value: unknown): string | null {
  const text = stringValue(value);
  return text || null;
}

function numberValue(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function stringArray(value: unknown): string[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .filter((item): item is string => typeof item === "string")
    .map((item) => item.trim())
    .filter(Boolean);
}
