import type { JobListItem, MatchFilter, SortOption } from "@/components/find-jobs/jobTypes";
import { MATCH_THRESHOLD } from "@/lib/utils";

export type JobsQuery = {
  runId: string;
  search: string;
  match: MatchFilter;
  sort: SortOption;
  page: number;
};

type JobRow = {
  id: string;
  company: string;
  title: string;
  salary: string | null;
  location: string;
  job_type: string | null;
  external_apply_url: string | null;
  about_role: string | null;
  match_reason: string | null;
  matched_skills: string[];
  missing_skills: string[];
  status: "discovered" | "accepted";
  source: string;
  match_score: number;
  found_at: string;
};

type JobsResult = {
  jobs: JobListItem[];
  currentPage: number;
  totalResults: number;
};

type JobsDataClient = {
  database: {
    from(table: "jobs"): {
      select(columns: string): JobsQueryBuilder;
    };
  };
};

type JobsQueryBuilder = {
  eq(column: string, value: string): JobsQueryBuilder;
  order(column: "found_at", options: { ascending: boolean }): Promise<{ data: unknown; error: unknown }>;
};

export const JOBS_PAGE_SIZE = 20;

export function parseJobsQuery(searchParams: Record<string, string | string[] | undefined>): JobsQuery {
  const match = parseMatchFilter(readParam(searchParams.match));
  const sort = parseSortOption(readParam(searchParams.sort));
  const page = parsePage(readParam(searchParams.page));

  return {
    runId: readParam(searchParams.runId).trim(),
    search: readParam(searchParams.search).trim(),
    match,
    sort,
    page,
  };
}

export async function getJobsForUser(
  insforge: unknown,
  userId: string,
  query: JobsQuery,
): Promise<JobsResult> {
  // Narrow the SDK client here to avoid leaking InsForge's deep query-builder generics into page props.
  const client = insforge as JobsDataClient;
  if (!query.runId) {
    return { jobs: [], currentPage: 1, totalResults: 0 };
  }

  let request = client.database
    .from("jobs")
    .select(
      "id, run_id, company, title, salary, location, job_type, external_apply_url, about_role, match_reason, matched_skills, missing_skills, status, source, match_score, found_at",
    )
    .eq("user_id", userId);

  request = request.eq("run_id", query.runId);

  const { data, error } = await request
    .order("found_at", { ascending: false });

  if (error) {
    console.error("[jobs-data] load jobs", error);
    return { jobs: [], currentPage: 1, totalResults: 0 };
  }

  const rows = normalizeRows(data);
  const filtered = filterRows(rows, query);
  const sorted = sortRows(filtered, query.sort);
  const totalPages = Math.max(1, Math.ceil(filtered.length / JOBS_PAGE_SIZE));
  const currentPage = Math.min(query.page, totalPages);
  const start = (currentPage - 1) * JOBS_PAGE_SIZE;
  const paged = sorted.slice(start, start + JOBS_PAGE_SIZE);

  return {
    jobs: paged.map(mapRowToListItem),
    currentPage,
    totalResults: filtered.length,
  };
}

export function buildJobsPageHref(query: JobsQuery, page: number): string {
  const params = new URLSearchParams();

  if (query.runId) {
    params.set("runId", query.runId);
  }

  if (query.search) {
    params.set("search", query.search);
  }

  if (query.match !== "all") {
    params.set("match", query.match);
  }

  if (query.sort !== "match") {
    params.set("sort", query.sort);
  }

  if (page > 1) {
    params.set("page", String(page));
  }

  const search = params.toString();
  return search ? `/find-jobs?${search}` : "/find-jobs";
}

function filterRows(rows: JobRow[], query: JobsQuery): JobRow[] {
  const normalizedSearch = query.search.toLowerCase();

  return rows.filter((row) => {
    const matchesText =
      !normalizedSearch ||
      row.company.toLowerCase().includes(normalizedSearch) ||
      row.title.toLowerCase().includes(normalizedSearch);
    const matchesScore =
      query.match === "all" ||
      (query.match === "high" && row.match_score >= MATCH_THRESHOLD) ||
      (query.match === "low" && row.match_score < MATCH_THRESHOLD);

    return matchesText && matchesScore;
  });
}

function sortRows(rows: JobRow[], sort: SortOption): JobRow[] {
  return [...rows].sort((first, second) => {
    if (sort === "newest") {
      return new Date(second.found_at).getTime() - new Date(first.found_at).getTime();
    }

    if (sort === "oldest") {
      return new Date(first.found_at).getTime() - new Date(second.found_at).getTime();
    }

    return second.match_score - first.match_score;
  });
}

function mapRowToListItem(row: JobRow): JobListItem {
  return {
    id: row.id,
    company: row.company,
    role: row.title,
    matchScore: row.match_score,
    salary: row.salary,
    location: row.location,
    jobType: formatJobTypeLabel(row.job_type),
    applyUrl: row.external_apply_url ?? "",
    aboutRole: row.about_role ?? "",
    matchReason: row.match_reason ?? "",
    matchedSkills: row.matched_skills,
    missingSkills: row.missing_skills,
    status: row.status,
    source: row.source === "url" ? "URL" : "Search",
    dateFound: formatDateFound(row.found_at),
  };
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
    const status = parseJobStatus(item.status);

    if (!id || !company || !title || matchScore === null || !foundAt) {
      return [];
    }

    return [
      {
        id,
        company,
        title,
        salary: nullableString(item.salary),
        location: stringValue(item.location),
        job_type: nullableString(item.job_type),
        external_apply_url: nullableString(item.external_apply_url),
        about_role: nullableString(item.about_role),
        match_reason: nullableString(item.match_reason),
        matched_skills: stringArray(item.matched_skills),
        missing_skills: stringArray(item.missing_skills),
        status,
        source: stringValue(item.source),
        match_score: matchScore,
        found_at: foundAt,
      },
    ];
  });
}

function formatJobTypeLabel(value: string | null): string {
  if (value === "parttime") {
    return "Part-time";
  }

  if (value === "contract") {
    return "Contract";
  }

  return "Full-time";
}

function formatDateFound(value: string): string {
  const foundAt = new Date(value);

  if (Number.isNaN(foundAt.getTime())) {
    return "Recently";
  }

  return new Intl.DateTimeFormat("en-ZA", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(foundAt);
}

function readParam(value: string | string[] | undefined): string {
  if (Array.isArray(value)) {
    return value[0] ?? "";
  }

  return value ?? "";
}

function parsePage(value: string): number {
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 1;
}

function parseMatchFilter(value: string): MatchFilter {
  if (value === "high" || value === "low") {
    return value;
  }

  return "all";
}

function parseSortOption(value: string): SortOption {
  if (value === "newest" || value === "oldest") {
    return value;
  }

  return "match";
}

function parseJobStatus(value: unknown): "discovered" | "accepted" {
  return value === "accepted" ? "accepted" : "discovered";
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

  return value.filter((item): item is string => typeof item === "string").map((item) => item.trim()).filter(Boolean);
}
