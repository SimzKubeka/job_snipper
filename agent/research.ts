import { Stagehand } from "@browserbasehq/stagehand";
import { z } from "zod";

import { dossierSchema } from "./research-schema";
import { renderPrepPdf } from "./research-pdf";
import { openrouter } from "@/lib/openrouter";
import { capturePostHogEvent } from "@/lib/posthog-server";
import { createInsforgeServer } from "@/lib/insforge-server";
import type { ProfileRecord } from "@/types/profile";

export type { InterviewPrepDossier as CompanyDossier } from "./research-schema";
export type { InterviewPrepDossier } from "./research-schema";

export const RESEARCH_PDF_FILENAME = "interview-prep.pdf";

export function getResearchPdfKey(userId: string, jobId: string): string {
  return `${userId}/${jobId}/interview-prep.pdf`;
}

export function getInterviewPrepPdfKey(userId: string, jobId: string, company: string): string {
  const slug = slugify(company);
  return `${userId}/${jobId}/${slug}-interview-prep.pdf`;
}

export function isUserResearchKey(key: string, userId: string): boolean {
  return key.startsWith(`${userId}/`) && key.toLowerCase().endsWith("-interview-prep.pdf");
}

const SYNTHESIS_MODEL = "google/gemini-2.5-pro";
const MAX_SUB_PAGES = 3;
const SUB_PAGE_PRIORITY = ["about", "engineering", "product", "blog", "team"] as const;

export type ResearchResult =
  | { success: true; dossier: import("./research-schema").InterviewPrepDossier; pdfUrl: string | null }
  | { success: false; error: string };

type InsforgeClient = Awaited<ReturnType<typeof createInsforgeServer>>;

type JobRow = {
  id: string;
  company: string;
  title: string;
  about_role: string | null;
  matched_skills: string[];
  missing_skills: string[];
  external_apply_url: string | null;
};

const homepageSchema = z.object({
  oneLiner: z.string().describe("What the company does in one sentence"),
  productSummary: z.string().describe("What they build/sell and who it's for"),
  signals: z.array(z.string()).describe("Funding, notable customers, scale, mission, recent news"),
  pageLinks: z
    .array(
      z.object({
        url: z.string(),
        kind: z.enum(["about", "careers", "blog", "engineering", "product", "team", "other"]),
      }),
    )
    .describe("Internal links worth visiting"),
});

const subPageSchema = z.object({
  keyPoints: z.array(z.string()),
  technologies: z
    .array(z.string())
    .describe("Specific languages, frameworks, tools, platforms"),
  valuesOrCulture: z.array(z.string()).describe("Stated values, working style, team norms"),
  notable: z.array(z.string()).describe("Customers, funding, scale, projects, awards"),
});

type HomepageExtraction = z.infer<typeof homepageSchema>;
type SubPageExtraction = z.infer<typeof subPageSchema>;

export async function runCompanyResearch(
  insforge: InsforgeClient,
  userId: string,
  jobId: string,
): Promise<ResearchResult> {
  try {
    const job = await loadJob(insforge, userId, jobId);

    if (!job) {
      return { success: false, error: "Job not found or not accepted." };
    }

    const profile = await loadProfile(insforge, userId);

    if (!profile) {
      return { success: false, error: "Profile not found. Please complete your profile first." };
    }

    const homepageUrl = await resolveHomepageUrl(job);
    let companyResearch = "";
    const visitedUrls: string[] = [];

    const stagehand = new Stagehand({
      env: "BROWSERBASE",
      apiKey: process.env.BROWSERBASE_API_KEY!,
      projectId: process.env.BROWSERBASE_PROJECT_ID!,
      model: {
        modelName: "openai/google/gemini-2.5-pro",
        apiKey: process.env.OPENROUTER_API_KEY!,
        baseURL: "https://openrouter.ai/api/v1",
      },
      disablePino: true,
    });

    try {
      await stagehand.init();
      const page = stagehand.context.activePage()!;

      await page.goto(homepageUrl, { waitUntil: "domcontentloaded" });
      visitedUrls.push(homepageUrl);

      let homepageData: HomepageExtraction = {
        oneLiner: "",
        productSummary: "",
        signals: [],
        pageLinks: [],
      };

      try {
        homepageData = await stagehand.extract(
          "This is a company's homepage. Capture what the company actually does, who it's for, and any concrete signals (funding, customers, scale, mission, recent launches). Then find the internal links most worth visiting to research them as an employer.",
          homepageSchema,
        );
      } catch (err) {
        console.error("[agent/research] homepage extract", err);
      }

      if (homepageData.oneLiner || homepageData.productSummary) {
        const subPageCollections: SubPageExtraction[] = [];
        const prioritizedLinks = prioritizeLinks(homepageData.pageLinks);

        for (const link of prioritizedLinks.slice(0, MAX_SUB_PAGES)) {
          try {
            await page.goto(link.url, { waitUntil: "domcontentloaded" });
            visitedUrls.push(link.url);

            const subData = await stagehand.extract(
              "Extract substance that helps a candidate understand this company before applying: what they do, their values and how they work, the specific technologies and tools they use, notable projects or customers, and how the team operates. Ignore nav, footers, cookie banners, and generic marketing copy.",
              subPageSchema,
            );

            subPageCollections.push(subData);
          } catch (err) {
            console.error("[agent/research] sub-page extract", err);
          }
        }

        companyResearch = JSON.stringify({
          homepage: homepageData,
          subPages: subPageCollections,
        });
      }
    } finally {
      await stagehand.close();
    }

    const dossier = await synthesizeDossier(job, profile, companyResearch, visitedUrls);

    const { pdfUrl } = await saveDossierAndPdf(
      insforge,
      userId,
      jobId,
      job.company,
      job.title,
      profile.full_name || "Candidate",
      dossier,
    );

    await capturePostHogEvent(userId, "company_researched", {
      userId,
      jobId,
      company: job.company,
      pdfGenerated: pdfUrl !== null,
    });

    return { success: true, dossier, pdfUrl };
  } catch (error) {
    console.error("[agent/research]", error);
    return { success: false, error: "Company research failed. Please try again." };
  }
}

async function resolveHomepageUrl(job: JobRow): Promise<string> {
  const fallback = buildFallbackUrl(job.company);

  if (!job.external_apply_url) {
    return fallback;
  }

  try {
    const response = await fetch(job.external_apply_url, {
      redirect: "follow",
      signal: AbortSignal.timeout(8000),
    });

    const resolvedUrl = response.url;

    if (resolvedUrl.includes("adzuna.com")) {
      return fallback;
    }

    const hostname = new URL(resolvedUrl).hostname;
    const parts = hostname.split(".");
    const rootDomain = parts.length >= 2 ? parts.slice(-2).join(".") : hostname;

    return `https://${rootDomain}`;
  } catch {
    return fallback;
  }
}

function buildFallbackUrl(companyName: string): string {
  const clean = companyName
    .replace(/\s*(Inc\.?|LLC|Ltd\.?|Corp\.?|Co\.?).*$/i, "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "");

  return `https://www.${clean}.com`;
}

function slugify(companyName: string): string {
  return companyName
    .replace(/\s*(Inc\.?|LLC|Ltd\.?|Corp\.?|Co\.?).*$/i, "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function prioritizeLinks(
  links: HomepageExtraction["pageLinks"],
): HomepageExtraction["pageLinks"] {
  const seen = new Set<string>();
  const ordered: HomepageExtraction["pageLinks"] = [];

  for (const priority of SUB_PAGE_PRIORITY) {
    for (const link of links) {
      if (link.kind === priority && !seen.has(link.url)) {
        seen.add(link.url);
        ordered.push(link);
      }
    }
  }

  for (const link of links) {
    if (!seen.has(link.url) && link.kind !== "careers") {
      seen.add(link.url);
      ordered.push(link);
    }
  }

  return ordered;
}

async function synthesizeDossier(
  job: JobRow,
  profile: ProfileRecord,
  companyResearch: string,
  visitedUrls: string[],
): Promise<import("./research-schema").InterviewPrepDossier> {
  const isSenior = /senior|lead|staff|principal|architect/i.test(profile.experience_level ?? "");

  const systemPrompt = `You are a sharp career strategist preparing a candidate for a specific job interview.
Produce a comprehensive, hyper-personalised interview preparation document as a single JSON object.

CRITICAL RULES:
1. Ground all company claims in the provided research or job posting. NEVER invent funding, customers, headcount, or facts. If research was thin, signal it (\"likely\" or \"based on the job posting\").
2. All answers in technicalQA, behaviouralQA, and curveballs MUST be first-person AS this specific candidate, using their actual job titles, company names, and work history from their profile.
3. Technical depth MUST calibrate to the candidate's seniority:
   - junior / entry / graduate → fundamentals, eagerness to learn, recovering from mistakes
   - mid-level / intermediate → feature ownership, implementation quality, collaboration
   - senior → architectural decisions, cross-team influence, owning complex systems
   - lead / staff / principal / architect → technical strategy, system design at scale, engineering culture, org impact
4. improvementIdeas: return [] for junior or mid-level. For senior/lead/staff/principal/architect, return 3-5 collaborative improvement ideas framed as discussion-openers, NEVER criticism.
5. questionsToAsk MUST reference specific things from the research (specific tech, products, values, named initiatives). Generic questions are not acceptable.
6. gapsToAddress: each framingStrategy must use THIS candidate's real adjacent experience to bridge the gap. Never write generic advice like "you could learn X".
7. yourStory: write a first-person 200-250 word pitch tailored specifically to this role and company.

Return ONLY a JSON object — no markdown code fences, no prose surrounding it.

JSON shape:
{
  "coreMessages": ["3 one-sentence messages this candidate should land in every answer — specific to their profile and this role"],
  "companyOneLiner": "one sentence what the company does",
  "companyOverview": "2-3 sentence overview grounded in research",
  "companySignals": ["notable facts from research: funding, customers, scale, recent news"],
  "techStack": {
    "frontend": ["tech"],
    "backend": ["tech"],
    "infrastructure": ["tech"],
    "tools": ["observability, CI/CD, etc"],
    "whatThisReveals": "1-2 sentences on what this stack signals about the company"
  },
  "culture": ["values and working style — from research; empty array [] if research was very thin"],
  "roleWhatTheyWant": "1 paragraph on what they REALLY want beyond the listed requirements",
  "roleResponsibilities": ["key responsibilities extracted from the job posting"],
  "roleSuccessAt6Months": "1-2 sentences on what success looks like at 6 months",
  "fitMatrix": [{ "requirement": "key job requirement", "evidence": "candidate's real evidence from profile", "confidence": "strong|partial|gap" }],
  "yourEdge": ["2-3 sentences per item — specific strengths of THIS candidate for THIS role"],
  "gapsToAddress": [{ "skill": "missing skill", "framingStrategy": "bridge using this candidate's real adjacent experience" }],
  "yourStory": "first-person 200-250 word pitch tailored to this role",
  "technicalQA": [{ "question": "realistic technical question for this specific role", "answer": "first-person answer using this candidate's actual experience" }],
  "behaviouralQA": [{ "question": "STAR behavioural question", "answer": "first-person STAR answer using this candidate's real work history" }],
  "curveballs": [{ "question": "character or judgement question", "answer": "first-person thoughtful answer" }],
  "questionsToAsk": [{ "theme": "team|architecture|delivery|quality|culture", "question": "question referencing a specific thing from the research" }],
  "improvementIdeas": [],
  "prepPlan": {
    "tonight": ["specific concrete actions"],
    "tomorrowMorning": ["quick day-of refreshers"],
    "inTheRoom": ["tactical reminders for the actual interview"]
  },
  "sources": ["URLs visited during research"]
}`;

  const userPrompt = `COMPANY RESEARCH (from their website):
${companyResearch || "(no browser research collected — synthesise from job posting and profile only)"}

JOB POSTING:
Title: ${job.title}
Company: ${job.company}
Description: ${job.about_role ?? "(not provided)"}
Matched skills (candidate already has these): ${job.matched_skills.join(", ") || "none listed"}
Missing skills (candidate lacks these): ${job.missing_skills.join(", ") || "none listed"}

CANDIDATE PROFILE:
Name: ${profile.full_name || "Candidate"}
Current title: ${profile.current_title || "not provided"}
Experience level: ${profile.experience_level || "not provided"}
Years of experience: ${profile.years_experience ?? "not provided"}
Skills: ${profile.skills.join(", ") || "not provided"}
Work history: ${JSON.stringify(profile.work_experience ?? [])}
Education: ${JSON.stringify(profile.education ?? {})}
${isSenior ? "\nThis is a senior/lead level candidate. Include improvementIdeas (3-5 items)." : "\nThis is a junior/mid level candidate. improvementIdeas must be []."}`;

  try {
    const response = await openrouter.chat.completions.create({
      model: SYNTHESIS_MODEL,
      temperature: 0.4,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
    });

    const content = response.choices[0]?.message?.content ?? "";
    const parsed = parseJsonObject(content);
    const validation = dossierSchema.safeParse(parsed);

    if (!validation.success) {
      console.error("[agent/research] dossier validation failed", validation.error.flatten());
      return buildFallbackDossier(job.company, visitedUrls);
    }

    const result = validation.data;
    // Always ensure sources include visited URLs
    if (visitedUrls.length > 0 && result.sources.length === 0) {
      result.sources = visitedUrls;
    }

    return result;
  } catch (error) {
    console.error("[agent/research] synthesis", error);
    return buildFallbackDossier(job.company, visitedUrls);
  }
}

async function saveDossierAndPdf(
  _insforge: InsforgeClient,
  userId: string,
  jobId: string,
  company: string,
  jobTitle: string,
  candidateName: string,
  dossier: import("./research-schema").InterviewPrepDossier,
): Promise<{ pdfUrl: string | null }> {
  // Fresh client — the JWT from the original request expires during the Stagehand session.
  const insforge = await createInsforgeServer();
  const storageKey = getInterviewPrepPdfKey(userId, jobId, company);

  let pdfUrl: string | null = null;

  try {
    const buffer = await renderPrepPdf(dossier, candidateName, company, jobTitle);
    const pdfFile = new File([new Uint8Array(buffer)], RESEARCH_PDF_FILENAME, {
      type: "application/pdf",
    });

    // Remove before upload (upsert pattern)
    await insforge.storage.from("interview-prep").remove(storageKey);
    const { data: uploadData, error: uploadError } = await insforge.storage
      .from("interview-prep")
      .upload(storageKey, pdfFile);

    if (uploadError || !uploadData) {
      console.error("[agent/research] pdf upload", uploadError);
    } else {
      pdfUrl = uploadData.url ?? null;
    }
  } catch (err) {
    console.error("[agent/research] pdf generation", err);
  }

  const { error } = await insforge.database
    .from("jobs")
    .update({
      company_research: dossier,
      company_researched_at: new Date().toISOString(),
      research_pdf_key: storageKey,
      research_pdf_url: pdfUrl,
      interview_prep_pdf_url: pdfUrl,
    })
    .eq("id", jobId)
    .eq("user_id", userId);

  if (error) {
    console.error("[agent/research] save dossier", error);
  }

  return { pdfUrl };
}

async function loadJob(
  insforge: InsforgeClient,
  userId: string,
  jobId: string,
): Promise<JobRow | null> {
  const { data, error } = await insforge.database
    .from("jobs")
    .select("id, company, title, about_role, matched_skills, missing_skills, external_apply_url")
    .eq("id", jobId)
    .eq("user_id", userId)
    .eq("status", "accepted")
    .maybeSingle();

  if (error) {
    console.error("[agent/research] load job", error);
    return null;
  }

  if (!isRecord(data)) {
    return null;
  }

  return {
    id: stringValue(data.id),
    company: stringValue(data.company),
    title: stringValue(data.title),
    about_role: nullableString(data.about_role),
    matched_skills: stringArray(data.matched_skills),
    missing_skills: stringArray(data.missing_skills),
    external_apply_url: nullableString(data.external_apply_url),
  };
}

async function loadProfile(
  insforge: InsforgeClient,
  userId: string,
): Promise<ProfileRecord | null> {
  const { data, error } = await insforge.database
    .from("profiles")
    .select(
      "id, full_name, email, phone, location, current_title, experience_level, years_experience, skills, industries, work_experience, education, job_titles_seeking, remote_preference, preferred_locations, salary_expectation, cover_letter_tone, linkedin_url, portfolio_url, work_authorization, resume_pdf_url, resume_pdf_key, is_complete",
    )
    .eq("id", userId)
    .maybeSingle();

  if (error) {
    console.error("[agent/research] load profile", error);
    return null;
  }

  if (!isRecord(data)) {
    return null;
  }

  return data as unknown as ProfileRecord;
}

function buildFallbackDossier(
  company: string,
  sources: string[],
): import("./research-schema").InterviewPrepDossier {
  return {
    coreMessages: [],
    companyOneLiner: `Research for ${company} could not be completed.`,
    companyOverview: `Please review the job description for details about ${company}.`,
    companySignals: [],
    techStack: { frontend: [], backend: [], infrastructure: [], tools: [], whatThisReveals: "" },
    culture: [],
    roleWhatTheyWant: "See the job description for role context.",
    roleResponsibilities: [],
    roleSuccessAt6Months: "",
    fitMatrix: [],
    yourEdge: [],
    gapsToAddress: [],
    yourStory: "",
    technicalQA: [],
    behaviouralQA: [],
    curveballs: [],
    questionsToAsk: [],
    improvementIdeas: [],
    prepPlan: { tonight: [], tomorrowMorning: [], inTheRoom: [] },
    sources,
  };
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

    throw new Error("Synthesis response was not valid JSON");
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
  return text || null;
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
