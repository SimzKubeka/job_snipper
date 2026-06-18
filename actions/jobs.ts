"use server";

import { revalidatePath } from "next/cache";

import { createInsforgeServer } from "@/lib/insforge-server";
import { openrouter } from "@/lib/openrouter";
import { capturePostHogEvent } from "@/lib/posthog-server";
import { normalizeProfileRow } from "@/lib/profile-data";

export type JobActionState = {
  success: boolean;
  message: string;
};

export type ApplicationStage =
  | "accepted"
  | "researched"
  | "applied"
  | "interviewing"
  | "closed";

export type ManualJobActionState = {
  success: boolean;
  message: string;
  fieldErrors: Record<string, string>;
};

const MANUAL_JOB_INITIAL_SCORE = 50;
const URL_IMPORT_MODEL = "google/gemini-2.5-pro";

export async function acceptJobAction(jobId: string): Promise<JobActionState> {
  try {
    const insforge = await createInsforgeServer();
    const {
      data: { user },
      error: userError,
    } = await insforge.auth.getCurrentUser();

    if (userError || !user) {
      return { success: false, message: "Please sign in again before accepting this job." };
    }

    const { error } = await insforge.database
      .from("jobs")
      .update({
        status: "accepted",
        application_stage: "accepted",
        accepted_at: new Date().toISOString(),
      })
      .eq("id", jobId)
      .eq("user_id", user.id)
      .select()
      .single();

    if (error) {
      console.error("[actions/jobs] accept", error);
      return { success: false, message: "Could not accept this job. Please try again." };
    }

    revalidatePath("/find-jobs");
    revalidatePath("/dashboard");
    return { success: true, message: "Job accepted for follow-up." };
  } catch (error) {
    console.error("[actions/jobs]", error);
    return { success: false, message: "Could not accept this job. Please try again." };
  }
}

export async function addManualJobByUrl(
  _previousState: ManualJobActionState,
  formData: FormData,
): Promise<ManualJobActionState> {
  try {
    const rawUrl = formString(formData, "jobUrl");
    const url = parseHttpUrl(rawUrl);

    if (!url) {
      return {
        success: false,
        message: "Paste a valid job post URL.",
        fieldErrors: { jobUrl: "Enter a valid http or https URL." },
      };
    }

    const insforge = await createInsforgeServer();
    const {
      data: { user },
      error: userError,
    } = await insforge.auth.getCurrentUser();

    if (userError || !user) {
      return {
        success: false,
        message: "Please sign in again before adding this job.",
        fieldErrors: {},
      };
    }

    const { data: profileRow, error: profileError } = await insforge.database
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .maybeSingle();

    if (profileError) {
      console.error("[actions/jobs] load profile for URL import", profileError);
    }

    const profile = normalizeProfileRow(profileRow, user.id, user.email ?? "");
    const fetched = await fetchJobPost(url);
    const extracted = await extractManualJob(fetched.text, fetched.finalUrl, profile);
    const timestamp = new Date().toISOString();

    const { error: insertError } = await insforge.database
      .from("jobs")
      .insert([
        {
          user_id: user.id,
          run_id: null,
          source: "url",
          source_url: fetched.finalUrl,
          external_apply_url: fetched.finalUrl,
          title: extracted.title,
          company: extracted.company,
          location: extracted.location,
          salary: extracted.salary,
          job_type: extracted.jobType,
          about_role: extracted.aboutRole,
          responsibilities: extracted.responsibilities,
          requirements: extracted.requirements,
          nice_to_have: extracted.niceToHave,
          benefits: extracted.benefits,
          about_company: extracted.aboutCompany,
          match_score: extracted.matchScore,
          match_reason: extracted.matchReason,
          matched_skills: extracted.matchedSkills,
          missing_skills: extracted.missingSkills,
          status: "accepted",
          application_stage: "accepted",
          found_at: timestamp,
          accepted_at: timestamp,
        },
      ])
      .select()
      .single();

    if (insertError) {
      console.error("[actions/jobs] add manual URL", insertError);
      return {
        success: false,
        message: "Could not add this job. Please try again.",
        fieldErrors: {},
      };
    }

    await capturePostHogEvent(user.id, "job_found", {
      userId: user.id,
      source: "url",
      matchScore: extracted.matchScore,
    });

    revalidatePath("/dashboard");
    return {
      success: true,
      message: "Job added to your dashboard.",
      fieldErrors: {},
    };
  } catch (error) {
    console.error("[actions/jobs] add manual URL", error);
    return {
      success: false,
      message: "Could not read that job post. Please check the URL and try again.",
      fieldErrors: {},
    };
  }
}

export async function updateApplicationStage(
  jobId: string,
  stage: ApplicationStage,
): Promise<JobActionState> {
  try {
    const insforge = await createInsforgeServer();
    const {
      data: { user },
      error: userError,
    } = await insforge.auth.getCurrentUser();

    if (userError || !user) {
      return { success: false, message: "Please sign in again." };
    }

    const { error } = await insforge.database
      .from("jobs")
      .update({
        application_stage: stage,
        application_stage_changed_at: new Date().toISOString(),
      })
      .eq("id", jobId)
      .eq("user_id", user.id)
      .eq("status", "accepted");

    if (error) {
      console.error("[actions/jobs] update stage", error);
      return { success: false, message: "Could not update application stage. Please try again." };
    }

    revalidatePath("/dashboard");
    return { success: true, message: "Application stage updated." };
  } catch (error) {
    console.error("[actions/jobs]", error);
    return { success: false, message: "Could not update application stage. Please try again." };
  }
}

type ManualJobExtract = {
  title: string;
  company: string;
  location: string;
  salary: string | null;
  jobType: "fulltime" | "parttime" | "contract";
  aboutRole: string;
  responsibilities: string[];
  requirements: string[];
  niceToHave: string[];
  benefits: string[];
  aboutCompany: string;
  matchScore: number;
  matchReason: string;
  matchedSkills: string[];
  missingSkills: string[];
};

type ManualProfile = ReturnType<typeof normalizeProfileRow>;

async function fetchJobPost(url: URL): Promise<{ finalUrl: string; text: string }> {
  const response = await fetch(url, {
    redirect: "follow",
    headers: {
      "user-agent": "Job-Snipper/1.0 (+https://job-snipper.local)",
      accept: "text/html,application/xhtml+xml,text/plain",
    },
  });

  if (!response.ok) {
    throw new Error(`Job URL fetch failed: ${response.status}`);
  }

  const html = await response.text();
  return {
    finalUrl: response.url || url.toString(),
    text: htmlToText(html).slice(0, 12000),
  };
}

async function extractManualJob(
  jobText: string,
  jobUrl: string,
  profile: ManualProfile,
): Promise<ManualJobExtract> {
  if (jobText.trim().length < 80) {
    return fallbackManualJob(jobUrl);
  }

  try {
    const response = await openrouter.chat.completions.create({
      model: URL_IMPORT_MODEL,
      response_format: { type: "json_object" },
      temperature: 0.2,
      messages: [
        {
          role: "system",
          content:
            "You extract and score job posts for a technical candidate. Return ONLY valid JSON with the requested fields.",
        },
        {
          role: "user",
          content: buildManualJobPrompt(jobText, jobUrl, profile),
        },
      ],
    });

    const content = response.choices[0]?.message?.content ?? "";
    const parsed = parseJsonObject(content);
    return parsed ? normalizeManualJob(parsed, jobUrl) : fallbackManualJob(jobUrl);
  } catch (error) {
    console.error("[actions/jobs] extract manual URL", error);
    return fallbackManualJob(jobUrl);
  }
}

function buildManualJobPrompt(jobText: string, jobUrl: string, profile: ManualProfile): string {
  return `Extract this job post and score it against the candidate profile.

Return exactly this JSON shape:
{
  "title": "string",
  "company": "string",
  "location": "string",
  "salary": "string or null",
  "jobType": "fulltime | parttime | contract",
  "aboutRole": "one concise paragraph",
  "responsibilities": ["string"],
  "requirements": ["string"],
  "niceToHave": ["string"],
  "benefits": ["string"],
  "aboutCompany": "string",
  "matchScore": 0,
  "matchReason": "one concise paragraph",
  "matchedSkills": ["skill"],
  "missingSkills": ["skill"]
}

Rules:
- If the page text is noisy, infer only from visible job-post content.
- Use empty arrays for missing list fields and null for missing salary.
- matchScore must be an integer from 0 to 100.
- matchedSkills must only include skills the candidate actually has.
- missingSkills must be requirements strongly implied by the post.

JOB URL:
${jobUrl}

JOB PAGE TEXT:
${jobText}

CANDIDATE:
Current title: ${profile.current_title}
Experience level: ${profile.experience_level}
Years experience: ${profile.years_experience ?? "unknown"}
Skills: ${profile.skills.join(", ")}
Target roles: ${profile.job_titles_seeking.join(", ")}
Industries: ${profile.industries.join(", ")}
Work history: ${JSON.stringify(profile.work_experience)}`;
}

function normalizeManualJob(value: unknown, jobUrl: string): ManualJobExtract {
  if (!isRecord(value)) {
    return fallbackManualJob(jobUrl);
  }

  const fallback = fallbackManualJob(jobUrl);
  const matchScore = numberValue(value.matchScore) ?? numberValue(value.match_score) ?? fallback.matchScore;
  const jobType = stringValue(value.jobType ?? value.job_type).toLowerCase();

  return {
    title: stringValue(value.title) || fallback.title,
    company: stringValue(value.company) || fallback.company,
    location: stringValue(value.location) || fallback.location,
    salary: nullableString(value.salary),
    jobType: jobType === "parttime" || jobType === "contract" ? jobType : "fulltime",
    aboutRole: stringValue(value.aboutRole ?? value.about_role) || fallback.aboutRole,
    responsibilities: stringArray(value.responsibilities),
    requirements: stringArray(value.requirements),
    niceToHave: stringArray(value.niceToHave ?? value.nice_to_have),
    benefits: stringArray(value.benefits),
    aboutCompany: stringValue(value.aboutCompany ?? value.about_company),
    matchScore: Math.max(0, Math.min(100, Math.round(matchScore))),
    matchReason:
      stringValue(value.matchReason ?? value.match_reason) ||
      "This job was imported from a URL and saved for manual review.",
    matchedSkills: stringArray(value.matchedSkills ?? value.matched_skills),
    missingSkills: stringArray(value.missingSkills ?? value.missing_skills),
  };
}

function fallbackManualJob(jobUrl: string): ManualJobExtract {
  const host = safeHost(jobUrl);

  return {
    title: "Imported job post",
    company: host || "Company not listed",
    location: "Location not listed",
    salary: null,
    jobType: "fulltime",
    aboutRole: "This job was imported from a URL and saved for review.",
    responsibilities: [],
    requirements: [],
    niceToHave: [],
    benefits: [],
    aboutCompany: "",
    matchScore: MANUAL_JOB_INITIAL_SCORE,
    matchReason: "This job could not be scored automatically, but it was saved for review.",
    matchedSkills: [],
    missingSkills: [],
  };
}

function htmlToText(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, "\"")
    .replace(/&#39;/gi, "'")
    .replace(/\s+/g, " ")
    .trim();
}

function parseHttpUrl(value: string): URL | null {
  try {
    const url = new URL(value);

    if (url.protocol !== "http:" && url.protocol !== "https:") {
      return null;
    }

    return url;
  } catch {
    return null;
  }
}

function parseJsonObject(content: string): unknown | null {
  const cleaned = content.replace(/^```(?:json)?\n?/i, "").replace(/\n?```$/i, "").trim();

  try {
    return JSON.parse(cleaned) as unknown;
  } catch {
    const start = cleaned.indexOf("{");
    const end = cleaned.lastIndexOf("}");

    if (start >= 0 && end > start) {
      try {
        return JSON.parse(cleaned.slice(start, end + 1)) as unknown;
      } catch {
        return null;
      }
    }

    return null;
  }
}

function formString(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function safeHost(value: string): string {
  try {
    return new URL(value).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function stringValue(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function nullableString(value: unknown): string | null {
  const text = stringValue(value);
  return text.length > 0 ? text : null;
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
