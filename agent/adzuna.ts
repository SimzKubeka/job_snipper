import { openrouter } from "@/lib/openrouter";
import { capturePostHogEvent } from "@/lib/posthog-server";
import { MATCH_THRESHOLD } from "@/lib/utils";
import type { createInsforgeServer } from "@/lib/insforge-server";
import type { ProfileRecord } from "@/types/profile";

const ADZUNA_RESULTS_PER_PAGE = "10";
const MATCH_MODEL = "google/gemini-2.5-pro";
const UNSUPPORTED_UAE_MESSAGE =
  "UAE searches are not supported by Adzuna yet. Try South Africa or another supported market.";

export type FindJobsResult =
  | {
      success: true;
      data: {
        runId: string;
        jobsFound: number;
        strongMatches: number;
        message: string;
      };
    }
  | { success: false; error: string };

export type MarketDetection =
  | { supported: true; country: AdzunaCountry }
  | { supported: false; error: string };

type AdzunaCountry = "za" | "gb" | "us" | "ca" | "au";

type InsforgeClient = Awaited<ReturnType<typeof createInsforgeServer>>;

type AdzunaJob = {
  id: string;
  title: string;
  company: { display_name: string };
  location: { display_name: string };
  description: string;
  redirect_url: string;
  salary_min?: number;
  salary_max?: number;
  contract_type?: string;
  contract_time?: string;
  created?: string;
};

type ScoredJob = {
  matchScore: number;
  matchReason: string;
  matchedSkills: string[];
  missingSkills: string[];
};

type JobInsert = {
  user_id: string;
  run_id: string;
  source: "search";
  source_url: string;
  external_apply_url: string;
  title: string;
  company: string;
  location: string;
  salary: string | null;
  job_type: string;
  about_role: string;
  responsibilities: string[];
  requirements: string[];
  nice_to_have: string[];
  benefits: string[];
  about_company: string;
  match_score: number;
  match_reason: string;
  matched_skills: string[];
  missing_skills: string[];
  status: "discovered";
  found_at: string;
};

export function detectAdzunaMarket(location: string): MarketDetection {
  const normalized = location.toLowerCase().trim();

  if (/\b(uae|u\.a\.e|united arab emirates|dubai|abu dhabi|sharjah)\b/.test(normalized)) {
    return { supported: false, error: UNSUPPORTED_UAE_MESSAGE };
  }

  if (/\b(uk|united kingdom|england|scotland|wales|london|manchester|birmingham)\b/.test(normalized)) {
    return { supported: true, country: "gb" };
  }

  if (/\b(us|usa|united states|new york|san francisco|austin|seattle|chicago)\b/.test(normalized)) {
    return { supported: true, country: "us" };
  }

  if (/\b(canada|toronto|vancouver|montreal|calgary)\b/.test(normalized)) {
    return { supported: true, country: "ca" };
  }

  if (/\b(australia|sydney|melbourne|brisbane|perth)\b/.test(normalized)) {
    return { supported: true, country: "au" };
  }

  return { supported: true, country: "za" };
}

export function hasUsefulMatchingProfile(profile: ProfileRecord): boolean {
  return (
    profile.skills.length > 0 ||
    profile.job_titles_seeking.length > 0 ||
    profile.current_title.trim().length > 0 ||
    profile.work_experience.length > 0
  );
}

export async function discoverAndSaveJobs(
  insforge: InsforgeClient,
  userId: string,
  profile: ProfileRecord,
  jobTitle: string,
  location: string,
): Promise<FindJobsResult> {
  let runId = "";

  try {
    const market = detectAdzunaMarket(location);

    if (!market.supported) {
      return { success: false, error: market.error };
    }

    const { data: runData, error: runError } = await insforge.database
      .from("agent_runs")
      .insert([
        {
          user_id: userId,
          status: "running",
          job_title_searched: jobTitle,
          location_searched: location || null,
          jobs_found: 0,
        },
      ])
      .select()
      .single();

    if (runError) {
      console.error("[agent/adzuna] create run", runError);
      return { success: false, error: "Could not start job search. Please try again." };
    }

    runId = readId(runData);

    if (!runId) {
      return { success: false, error: "Could not start job search. Please try again." };
    }

    await capturePostHogEvent(userId, "job_search_started", {
      userId,
      jobTitle,
      location: location || "South Africa",
    });

    await logAgent(insforge, runId, userId, "info", `Started job search for ${jobTitle}.`);

    const jobs = await searchAdzuna(jobTitle, location, market.country);
    const savedJobs: JobInsert[] = [];

    for (const job of jobs) {
      const score = await scoreJob(job, profile);
      const record = mapAdzunaJobToInsert(job, score, userId, runId, market.country);
      const { error: jobError } = await insforge.database.from("jobs").insert([record]).select().single();

      if (jobError) {
        console.error("[agent/adzuna] save job", jobError);
        await logAgent(insforge, runId, userId, "warning", `Could not save ${record.title} at ${record.company}.`);
        continue;
      }

      savedJobs.push(record);
      await capturePostHogEvent(userId, "job_found", {
        userId,
        source: "search",
        matchScore: record.match_score,
      });
    }

    const strongMatches = savedJobs.filter((job) => job.match_score >= MATCH_THRESHOLD).length;

    await completeRun(insforge, runId, userId, "completed", savedJobs.length);
    await logAgent(
      insforge,
      runId,
      userId,
      "success",
      `Found ${jobs.length} jobs and saved ${strongMatches} strong matches.`,
    );

    return {
      success: true,
      data: {
        runId,
        jobsFound: savedJobs.length,
        strongMatches,
        message: `Found ${savedJobs.length} jobs and saved ${strongMatches} strong matches.`,
      },
    };
  } catch (error) {
    console.error("[agent/adzuna]", error);

    if (runId) {
      await completeRun(insforge, runId, userId, "failed", 0);
      await logAgent(insforge, runId, userId, "error", "Job search failed. Please try again.");
    }

    return { success: false, error: "Job search failed. Please try again." };
  }
}

async function searchAdzuna(jobTitle: string, location: string, country: AdzunaCountry): Promise<AdzunaJob[]> {
  const appId = process.env.ADZUNA_APP_ID;
  const appKey = process.env.ADZUNA_APP_KEY;

  if (!appId || !appKey) {
    throw new Error("Missing Adzuna credentials");
  }

  const params = new URLSearchParams({
    app_id: appId,
    app_key: appKey,
    what: jobTitle,
    category: "it-jobs",
    results_per_page: ADZUNA_RESULTS_PER_PAGE,
    "content-type": "application/json",
  });

  if (location.trim()) {
    params.set("where", location.trim());
  }

  const response = await fetch(`https://api.adzuna.com/v1/api/jobs/${country}/search/1?${params.toString()}`);

  if (!response.ok) {
    throw new Error(`Adzuna API error: ${response.status}`);
  }

  const payload = (await response.json()) as unknown;

  if (!isRecord(payload) || !Array.isArray(payload.results)) {
    return [];
  }

  return payload.results.flatMap((item): AdzunaJob[] => {
    if (!isRecord(item)) {
      return [];
    }

    const title = stringValue(item.title);
    const description = stringValue(item.description);
    const redirectUrl = stringValue(item.redirect_url);
    const company = isRecord(item.company) ? stringValue(item.company.display_name) : "";
    const jobLocation = isRecord(item.location) ? stringValue(item.location.display_name) : "";

    if (!title || !company || !redirectUrl) {
      return [];
    }

    return [
      {
        id: stringValue(item.id),
        title,
        company: { display_name: company },
        location: { display_name: jobLocation },
        description,
        redirect_url: redirectUrl,
        salary_min: numberValue(item.salary_min),
        salary_max: numberValue(item.salary_max),
        contract_type: stringValue(item.contract_type),
        contract_time: stringValue(item.contract_time),
        created: stringValue(item.created),
      },
    ];
  });
}

async function scoreJob(job: AdzunaJob, profile: ProfileRecord): Promise<ScoredJob> {
  try {
    const response = await openrouter.chat.completions.create({
      model: MATCH_MODEL,
      temperature: 0.2,
      messages: [
        {
          role: "system",
          content:
            "You are a technical job matching assistant. Return ONLY valid JSON with matchScore, matchReason, matchedSkills, and missingSkills.",
        },
        {
          role: "user",
          content: buildScoringPrompt(job, profile),
        },
      ],
    });

    const content = response.choices[0]?.message?.content ?? "";
    return normalizeScore(parseJsonObject(content));
  } catch (error) {
    console.error("[agent/adzuna] score job", error);
    return {
      matchScore: 50,
      matchReason: "This job could not be scored automatically, but it was saved for review.",
      matchedSkills: [],
      missingSkills: [],
    };
  }
}

function buildScoringPrompt(job: AdzunaJob, profile: ProfileRecord): string {
  return `Score this job against the candidate profile.

Return exactly this JSON shape:
{
  "matchScore": 0,
  "matchReason": "one concise paragraph",
  "matchedSkills": ["skill"],
  "missingSkills": ["skill"]
}

Rules:
- matchScore must be an integer from 0 to 100.
- matchedSkills must only include skills the candidate actually has.
- missingSkills must only include skills required or strongly implied by the job.
- Keep matchReason specific and practical.

JOB:
Title: ${job.title}
Company: ${job.company.display_name}
Location: ${job.location.display_name}
Description: ${job.description}

CANDIDATE:
Current title: ${profile.current_title}
Experience level: ${profile.experience_level}
Years experience: ${profile.years_experience ?? "unknown"}
Skills: ${profile.skills.join(", ")}
Target roles: ${profile.job_titles_seeking.join(", ")}
Industries: ${profile.industries.join(", ")}
Work history: ${JSON.stringify(profile.work_experience)}`;
}

function mapAdzunaJobToInsert(
  job: AdzunaJob,
  score: ScoredJob,
  userId: string,
  runId: string,
  country: AdzunaCountry,
): JobInsert {
  return {
    user_id: userId,
    run_id: runId,
    source: "search",
    source_url: job.redirect_url,
    external_apply_url: job.redirect_url,
    title: job.title,
    company: job.company.display_name,
    location: job.location.display_name,
    salary: formatSalary(job.salary_min, job.salary_max, country),
    job_type: formatJobType(job.contract_type, job.contract_time),
    about_role: job.description,
    responsibilities: [],
    requirements: [],
    nice_to_have: [],
    benefits: [],
    about_company: "",
    match_score: score.matchScore,
    match_reason: score.matchReason,
    matched_skills: score.matchedSkills,
    missing_skills: score.missingSkills,
    status: "discovered",
    found_at: job.created || new Date().toISOString(),
  };
}

function formatSalary(min: number | undefined, max: number | undefined, country: AdzunaCountry): string | null {
  if (min === undefined && max === undefined) {
    return null;
  }

  const symbol = country === "za" ? "R" : "$";
  const format = (amount: number): string => `${symbol}${Math.round(amount / 1000)}k`;

  if (min !== undefined && max !== undefined) {
    return `${format(min)} - ${format(max)}`;
  }

  return format(min ?? max ?? 0);
}

function formatJobType(contractType: string | undefined, contractTime: string | undefined): string {
  const normalizedType = contractType?.toLowerCase().trim() ?? "";
  const normalizedTime = contractTime?.toLowerCase().trim() ?? "";

  if (normalizedTime === "part_time") {
    return "parttime";
  }

  if (normalizedType === "contract") {
    return "contract";
  }

  return "fulltime";
}

async function completeRun(
  insforge: InsforgeClient,
  runId: string,
  userId: string,
  status: "completed" | "failed",
  jobsFound: number,
): Promise<void> {
  const { error } = await insforge.database
    .from("agent_runs")
    .update({
      status,
      jobs_found: jobsFound,
      completed_at: new Date().toISOString(),
    })
    .eq("id", runId)
    .eq("user_id", userId)
    .select()
    .single();

  if (error) {
    console.error("[agent/adzuna] complete run", error);
  }
}

async function logAgent(
  insforge: InsforgeClient,
  runId: string,
  userId: string,
  level: "info" | "success" | "warning" | "error",
  message: string,
): Promise<void> {
  const { error } = await insforge.database
    .from("agent_logs")
    .insert([{ run_id: runId, user_id: userId, level, message }])
    .select()
    .single();

  if (error) {
    console.error("[agent/adzuna] log", error);
  }
}

function parseJsonObject(content: string): unknown {
  const cleaned = content.replace(/^```(?:json)?\n?/i, "").replace(/\n?```$/i, "").trim();

  try {
    return JSON.parse(cleaned) as unknown;
  } catch {
    const match = /\{[\s\S]*\}/.exec(cleaned);

    if (match) {
      return JSON.parse(match[0]) as unknown;
    }

    throw new Error("Scoring response was not valid JSON");
  }
}

function normalizeScore(value: unknown): ScoredJob {
  if (!isRecord(value)) {
    throw new Error("Scoring response was not an object");
  }

  const rawScore = numberValue(value.matchScore) ?? numberValue(value.match_score) ?? 0;
  const matchScore = Math.max(0, Math.min(100, Math.round(rawScore)));
  const matchReason = stringValue(value.matchReason) || stringValue(value.match_reason) || "Saved for review.";

  return {
    matchScore,
    matchReason,
    matchedSkills: stringArray(value.matchedSkills ?? value.matched_skills),
    missingSkills: stringArray(value.missingSkills ?? value.missing_skills),
  };
}

function readId(value: unknown): string {
  return isRecord(value) ? stringValue(value.id) : "";
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function stringValue(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function numberValue(value: unknown): number | undefined {
  return typeof value === "number" && Number.isFinite(value) ? value : undefined;
}

function stringArray(value: unknown): string[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value.filter((item): item is string => typeof item === "string").map((item) => item.trim()).filter(Boolean);
}
