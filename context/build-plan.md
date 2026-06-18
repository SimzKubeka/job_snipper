# Build Plan

## Core Principle

Full page UI built with mock data first — verified visually before any logic is written. Then functionality is built and wired to the UI step by step. Every feature must be visible and testable before moving to the next. No invisible backend phases.

---

## Phase 1 — Foundation

### 01 Homepage

Build the complete homepage UI.

**UI:**

- Navbar — logo, Dashboard, Find Jobs, Profile links, Start for free button
- Hero section — headline, subheadline, Get Started CTA and Find Your First Match CTA
- Dashboard preview screenshot embedded below hero
- Features section — three value props with descriptions
- Testimonial section
- Bottom CTA section
- Footer

**Logic:**

- Get Started and Start for free → /login if not authenticated, /dashboard if authenticated

---

### 02 Auth

InsForge authentication — Google and GitHub OAuth.

**UI:**

- Login page — Google OAuth button, GitHub OAuth button

**Logic:**

- Google OAuth via InsForge
- GitHub OAuth via InsForge
- OAuth callback handler
- Session management
- Middleware protecting /dashboard, /profile, /find-jobs, /find-jobs/[id]
- After login → redirect to /dashboard

---

### 03 PostHog Initialization

Set up PostHog before any events fire. Must be done before any agent features.

**Logic:**

- Create lib/posthog-client.ts — PostHog browser client, initialized with NEXT_PUBLIC_POSTHOG_KEY and NEXT_PUBLIC_POSTHOG_HOST
- Create lib/posthog-server.ts — PostHog server client with flushAt: 1 and flushInterval: 0
- Initialize PostHog in root app layout — wraps entire app
- posthog.identify() called after successful login with user ID
- posthog.reset() called on logout

---

### 04 Database Schema

All InsForge tables and storage bucket created before any data is written.

**Logic:**

- Create `profiles` table with all columns from architecture.md
- Create `agent_runs` table
- Create `jobs` table with all columns including:
  - tailored fields
  - company_research jsonb column
  - source values: 'search' | 'url'
- Create `agent_logs` table
- Create `resumes` storage bucket with authenticated access only
- Row level security policies on all four tables — always filter by user_id

---

## Phase 2 — Profile Page

### 05 Profile Page — Full UI

Build the complete profile page UI with mock data. No save logic yet.

**UI:**

- Profile needs attention banner at top — completion percentage ring, missing field tags highlighted (e.g. PHONE, LOCATION, EDUCATION)
- Resume section — drag and drop upload area, "Click to upload or drag and drop" text, PDF only note, Select Resume button, Generate Resume from Profile button below
- Profile Information form with clearly labeled sections:
  - Personal Info — Full Name, Email (pre-filled, not editable), Phone Number, Location, LinkedIn URL, Portfolio/GitHub, Work Authorization dropdown
  - Professional Info — Current Job Title, Experience Level dropdown, Years of Experience, Skills tag input with Add button, Industries tag input with Add button
  - Work Experience — up to 3 roles, each with Company Name, Job Title, Start Date, End Date, Currently working here checkbox, Key Responsibilities textarea. Add role button.
  - Education — Highest Degree dropdown, Field of Study, Institution Name, Graduation Year
  - Job Preferences — Job Titles Seeking, Remote Preference dropdown, Salary Expectation, Preferred Locations, Cover Letter Tone dropdown
- Save Profile button at bottom

---

### 06 Profile Save Logic

Wire profile form to InsForge DB.

**Logic:**

- Server Action in actions/profile.ts saves all form fields to profiles table
- Resume PDF uploaded to InsForge Storage at resumes/{user_id}/resume.pdf with upsert: true
- resume_pdf_url saved to profiles table after upload
- is_complete set to true when all required fields are filled
- Completion percentage and missing fields calculated and saved
- Form pre-fills with existing data on return visits
- revalidatePath('/profile') called after save

---

### 07 AI Profile Extraction from Resume

Extract from Resume button — LLM reads uploaded PDF and auto-fills profile form fields.

**UI:**

- Extract from Resume button appears after resume is uploaded
- Loading state while processing
- Form fields populate automatically after extraction (all extractable fields overwritten)
- Undo banner appears: "X fields updated from your resume — Undo" — one click restores pre-extraction state
- User reviews, edits if needed, and saves manually

**Logic:**

- API route authenticates user, fetches current resume PDF buffer from InsForge Storage using `resume_pdf_key`
- pdf-parse extracts raw text from PDF buffer
- If extracted text is empty or too short — return error: "Could not extract text from this PDF. Please try a different file."
- OpenRouter (google/gemini-2.5-pro) reads extracted text and returns structured JSON matching all extractable profile field names
- Form fields populated with extracted data; pre-extraction snapshot kept in memory for undo
- User saves manually after reviewing

**V2 — Extraction Review Modal**

Before applying extracted values to the form, show a modal comparing current vs extracted values side by side. User confirms field-by-field or applies all at once before the form is touched.

---

### 08 Resume PDF Generation from Profile

Generate a clean professional PDF resume from current profile data using google/gemini-2.5-pro

**Logic:**

- POST /api/resume/generate
- Reads current profile data from profiles table
- google/gemini-2.5-pro generates professional resume content:
  - Professional summary paragraph
  - Polished work experience bullet points
  - Clean professional language throughout
- @react-pdf/renderer renders google/gemini-2.5-pro output into clean single-page PDF using renderToBuffer()
- Buffer uploaded to InsForge Storage at resumes/{user_id}/resume.pdf with upsert: true
- resume_pdf_url updated in profiles table

---

## Phase 3 — Find Jobs Page

### 09 Find Jobs Page — Full UI

Build the complete Find Jobs page UI with mock data. No logic yet.

**UI:**

- Search controls card at top:
  - JOB TITLE label + input with search icon placeholder "Frontend Engineer"
  - LOCATION label + input placeholder "Remote, New York..."
  - Find Jobs button with search icon
  - Success message area below controls — green banner: "Found 8 jobs and saved 4 strong matches."
- Job list section below:
  - Filter bar: text search input "Filter by company or role...", All Matches dropdown, Match Score sort dropdown
  - Jobs table with columns: COMPANY, ROLE, MATCH SCORE (color coded progress bar + percentage), SALARY EST., SOURCE (Search/URL badge), DATE FOUND
  - Pagination — "Showing 1 to 6 of 24 results", Previous, page numbers, Next

---

### 10 Adzuna Job Discovery

Agent calls Adzuna API to find jobs matching user's search criteria, scores them against user profile, saves to DB, and returns the latest run to the Find Jobs UI. South Africa is the default market. UAE searches return a friendly unsupported-market error because Adzuna does not support UAE/AE.

**UI:**

- `/find-jobs` loads with an empty table until a live search completes
- Search submission shows a loader row inside the table while Adzuna/scoring is running
- Search success navigates to `/find-jobs?runId={runId}` and displays only that run's saved results
- Reset clears the URL/search state and returns the table to the empty state without deleting saved jobs
- Selecting a table row opens an in-page job details modal with role, company, location, salary, match reasoning, skills, description, and external job link
- Job details modal includes an Accept Job action that marks the row as accepted for dashboard follow-up and application work

**Logic:**

- POST /api/agent/find receives jobTitle and location from client
- Call Adzuna API:
  - GET https://api.adzuna.com/v1/api/jobs/{country}/search/1
  - params: what={jobTitle}, where={location}, category=it-jobs, results_per_page=10, app_id, app_key
  - Detect country from location input; default to `za`
  - Block UAE terms (`uae`, `united arab emirates`, `dubai`, `abu dhabi`, `sharjah`) before creating an agent run
- For each job returned:
  - Extract title, company, location, salary, description snippet, redirect_url
  - google/gemini-2.5-pro scores job against user profile:
    - matchScore - integer 0-100
    - matchReason - one paragraph explanation
    - matchedSkills - skills user has that job requires
    - missingSkills - skills job requires that user lacks
  - Save complete record to jobs table:
    - source: 'search'
    - run_id from agent_runs record
    - status: 'discovered'
    - All structured fields saved
- Create agent_run record in DB
- After all jobs saved, update agent_run with total count and return success message to frontend
- Accepted jobs update `jobs.status` to `accepted`; dashboard/application workflows consume accepted rows later

**PostHog events:** `job_search_started`, `job_found`

---
### 11 Filter + Sort + Pagination

Wire filter tabs, sort dropdown, text search, and pagination to real InsForge DB data.

**Logic:**

- All Matches tab — all jobs for current user
- High Match filter — jobs with match_score >= 70
- Low Match filter — jobs with match_score < 70
- Sort by Match Score — order by match_score descending
- Sort by Newest — order by found_at descending
- Sort by Oldest — order by found_at ascending
- Text search — filter by company name or job title (case insensitive)
- Pagination — 20 jobs per page, total count shown

---

## Phase 4 — Job Details Page

### 12 — Accept Job Flow + Job Details Page (Updated)

A job selected from Find Jobs opens a modal with a detailed summary. Accepting it via the Add to Dashboard button adds the job to the Dashboard, where it appears as an expandable entry that opens the full job details breakdown.

**Feature 12 route and dashboard update:**

- The full job details route is `/dashboard/jobs/[id]`, not `/find-jobs/[id]`.
- The Dashboard accepted-job entry expands inline before the user opens the details page.
- Expanded entries include a UI-only application progress bar with stages: Added -> Research -> Prepare -> Applied.
- The View Job button appears on the right side of the application progress bar and links to `/dashboard/jobs/[id]`.
- Durable application progress persistence is deferred to Feature 13.

**Flow:**

- Find Jobs -> select a job -> modal opens -> Add to Dashboard -> job appears in Dashboard -> expand Dashboard entry -> View Job -> full job details page

**Modal UI (opens on job select from Find Jobs):**

- Detailed summary of the job pulled from DB — company name, job title, match score badge, salary est., location, match reason snippet, key matched/missing skills
- View Job Post link (redirect_url)
- Add to Dashboard button — accepts the job and adds it to the Dashboard
- Close/dismiss control

**Logic:**

- Add to Dashboard marks the job as accepted for the current user using the existing `jobs.status = 'accepted'` field
- Accepted jobs surface in the Dashboard as expandable entries
- Expanding a Dashboard entry shows a compact summary and an application progress bar
- Application progress is UI-only in Feature 12 and defaults to the first stage for accepted jobs
- The progress bar stages are: Added -> Research -> Prepare -> Applied
- The View Job button appears on the right side of the application progress bar
- View Job navigates to `/dashboard/jobs/[id]`
- Only accepted jobs appear in the Dashboard list

---

### Job Details Page — Full UI

Reached at `/dashboard/jobs/[id]` by opening an accepted job from the Dashboard. Job data from DB is already available - wire real data for all job info and match sections immediately. Company research section shows empty state only.

**UI:**

- Back to Dashboard link
- Job header — company logo placeholder, job title, company name, match score badge with percentage, View Job Post button (links to redirect_url)
- Info cards row — Salary Est., Location, Job Type, Date Found
- AI Match Reasoning section — match reason paragraph from google/gemini-2.5-pro
- Required Skills vs Your Profile — matched skills as green badges, missing skills as red/orange badges
- Job Description section — description content from Adzuna
- Company Research card — empty state with Research Company button. After research: structured dossier with company overview, tech stack, culture, why this role, interview prep
- Apply Now button (links to redirect_url, opens in new tab)

**Logic:**

- `/dashboard/jobs/[id]` authenticates the current user server-side
- Query `jobs` by `id`, `user_id`, and `status = 'accepted'`
- If unauthenticated, redirect to `/login?next=/dashboard/jobs/[id]`
- If the job is missing, belongs to another user, or is not accepted, show the standard not-found state
- No company research agent work happens in Feature 12

---

# Feature 13 — Company Research Agent (Updated)

Agent researches the company using their public website and builds a structured dossier using a single Browserbase session. Three data sources fused together: company website content, job description from DB, user profile from DB.

**Logic:**

- POST /api/agent/research receives jobId
- Load job data from DB — extract company_name, job description, matched_skills, missing_skills
- Only accepted jobs can be researched from the Dashboard job details flow
- Load user profile from DB — skills, experience, work history
- Derive company homepage URL by following the Adzuna redirect with server-side fetch() — no browser needed for this step:
  - fetch(redirect_url, { redirect: "follow" }) follows HTTP redirects natively before the browser opens
  - Use response.url as the real employer job page URL
  - Strip subdomain from response.url hostname (e.g. jobs.stripe.com → stripe.com)
  - Construct homepage URL as https://{rootDomain}
  - If response.url still contains "adzuna.com" or fetch throws — fall back to https://www.{company}.com (company name from DB)
  - If Stagehand gets no meaningful content (oneLiner and productSummary empty) — skip browser research entirely, proceed to google/gemini-2.5-pro synthesis with job description and profile only
- Open single Browserbase session with Stagehand
  **Stagehand homepage extraction:**

```typescript
const homepage = await stagehand.extract({
  instruction:
    "This is a company's homepage. Capture what the company actually does, who it's for, and any concrete signals (funding, customers, scale, mission, recent launches). Then find the internal links most worth visiting to research them as an employer.",
  schema: z.object({
    oneLiner: z.string().describe("What the company does in one sentence"),
    productSummary: z
      .string()
      .describe("What they build/sell and who it's for"),
    signals: z
      .array(z.string())
      .describe("Funding, notable customers, scale, mission, recent news"),
    pageLinks: z
      .array(
        z.object({
          url: z.string(),
          kind: z.enum([
            "about",
            "careers",
            "blog",
            "engineering",
            "product",
            "team",
            "other",
          ]),
        }),
      )
      .describe("Internal links worth visiting"),
  }),
});
```

If oneLiner and productSummary are empty — bail to synthesis with job description and profile only.

**Stagehand sub-page extraction (max 3 pages — prefer about/blog/engineering/product over careers):**

```typescript
const page = await stagehand.extract({
  instruction:
    "Extract substance that helps a candidate understand this company before applying: what they do, their values and how they work, the specific technologies and tools they use, notable projects or customers, and how the team operates. Ignore nav, footers, cookie banners, and generic marketing copy.",
  schema: z.object({
    keyPoints: z.array(z.string()),
    technologies: z
      .array(z.string())
      .describe("Specific languages, frameworks, tools, platforms"),
    valuesOrCulture: z
      .array(z.string())
      .describe("Stated values, working style, team norms"),
    notable: z
      .array(z.string())
      .describe("Customers, funding, scale, projects, awards"),
  }),
});
```

- Close Browserbase session after homepage + max 3 sub-pages
  **google/gemini-2.5-pro synthesis (runs after browser closes):**

System prompt:

```
You are a sharp career strategist preparing a candidate to apply for a specific role.
You are given (a) research collected from the company's own website, (b) the job posting,
and (c) the candidate's profile. Produce a concise, concrete briefing that gives this
specific candidate an edge for this specific role.

Rules:
- Ground every company claim in the provided research or job posting. Never invent
  funding, customers, headcount, or facts. If research was thin, infer carefully from
  the job posting and say what's inferred.
- Be specific to THIS candidate. Connect their actual skills and past work to this
  company's stack, product, and values. No generic advice that would apply to anyone.
- Turn the candidate's missing skills into a strategy: how to frame the gap honestly
  and what adjacent experience to lean on.
- Talking points and questions must reference real things from the research, the kind
  of detail that signals the candidate did their homework.
- Keep every item tight: one or two sentences. No fluff.

Return ONLY valid JSON.
```

User prompt feeds three data sources:

```
COMPANY RESEARCH (from their website): {companyResearch}
JOB POSTING: title, company, description, matched_skills, missing_skills
CANDIDATE PROFILE: current_title, years_experience, experience_level, skills, work_experience
```

Temperature: 0.4

**Dossier shape saved to jobs.company_research jsonb:**

```json
{
  "companyOverview": "string",
  "techStack": ["string"],
  "culture": ["string"],
  "whyThisRole": "string",
  "yourEdge": ["string"],
  "gapsToAddress": ["string"],
  "smartQuestions": ["string"],
  "interviewPrep": ["string"],
  "sources": ["string"]
}
```

- Save complete dossier to jobs.company_research jsonb column
- Always return a dossier — never fail silently. If browser research failed, google/gemini-2.5-pro synthesizes from job description and profile alone.
  **PostHog event:** `company_researched` — { userId, jobId, company }

**Application workflow items to carry forward from Feature 12:**

- Decide whether application progress should be persisted in `jobs` or a separate application tracking table
- Add durable application progress state if needed, replacing the Feature 12 UI-only default
- Define the canonical progress stages and allowed transitions
- Decide whether applying via external link should automatically advance progress to Applied or remain manual
- Add any future dashboard filters or counts that depend on accepted/application progress state

---

## Job Details UI — Company Research Card (Updated)

The Company Research card on the job details page must render all 9 fields:

- **Company Overview** — paragraph
- **Tech Stack** — tag list
- **Culture** — bullet list
- **Why This Role** — paragraph
- **Your Edge** — bullet list (highlight — specific to this candidate)
- **Gaps to Address** — bullet list (reframed as strategy, not weaknesses)
- **Smart Questions** — bullet list (questions to ask in interview)
- **Interview Prep** — bullet list
- **Sources** — small text, links to pages researched

## Phase 5 — Dashboard

### 14 Dashboard Page — Full UI

Build the complete dashboard UI with mock data. The dashboard is the home for accepted jobs — a pipeline tracker first, analytics second.

**UI:**

- Incomplete profile banner at top if profile not complete
- Four stat cards: Jobs in Pipeline, Avg. Match Rate, Companies Researched, Applications Sent — mock numbers with trend indicators
- Accepted Jobs table — the primary section, all jobs the user has added to the dashboard:
  - Columns: COMPANY, ROLE, MATCH SCORE (color coded progress bar + percentage), STATUS, RESEARCH (done badge / Research button), DOCS (CV + cover letter ready indicator), DATE ADDED, ACTIONS
  - STATUS as an editable pipeline stage: Accepted → Researched → Applied → Interviewing → Closed
  - Row click opens the full job details page
  - Filter bar: text search "Filter by company or role...", status dropdown, match score sort
  - Empty state — "No jobs yet. Find and accept jobs to track them here." with Find Jobs CTA
- Recent Activity card — list of 5 entries with colored dots and timestamps (job accepted, company researched, docs generated, status changed)
- Pipeline by Stage — small bar chart showing count of jobs per status stage (mock data)
- Match Score Distribution — bar chart (mock data, ranges 50-60%, 60-70%, 70-80%, 80-90%, 90-100%)
- input field to insert job post a user may want to add to their dashboard

---

### 15 Stats Bar — Real Data

Wire four stat cards to real InsForge DB data for current user.

**Logic:**

- Jobs in Pipeline — COUNT of jobs where user_id = current user AND accepted = true
- Avg. Match Rate — AVG of match_score across all accepted jobs for current user
- Companies Researched — COUNT of accepted jobs where company_research IS NOT NULL and user_id = current user
- Applications Sent — COUNT of accepted jobs where status = 'Applied' (or beyond) for current user

---

### 16 Accepted Jobs Table — Real Data

Wire the accepted jobs table, filters, and status control to real InsForge DB data for current user.

**Logic:**

- Query jobs table — all jobs where user_id = current user AND accepted = true
- Render columns: company, role, match score, status, research state (company_research present), docs state (CV + cover letter generated), date added (accepted_at)
- STATUS dropdown writes the selected pipeline stage back to the jobs record — Accepted → Researched → Applied → Interviewing → Closed
- Row click navigates to the full job details page
- Filter bar — text search by company or job title (case insensitive), status dropdown filter, match score sort
- Empty state shown when user has no accepted jobs
- Add job by URL input — submits a job post URL, runs the URL discovery path (source: 'url'), scores it, saves as an accepted job, and appends it to the table
- revalidatePath('/dashboard') after status changes and additions

---

### 17 Recent Activity — Real Data

Wire recent activity list to real InsForge DB data for current user.

**Logic:**

- Query agent_runs table — most recent runs for current user
- Query jobs table — most recent accepted, researched, and status-changed entries for current user
- Merge and sort all by created_at descending — take last 5-10 entries
- Format each into human readable string:
  - agent_run completed → "Found X jobs for [jobTitle] — [time ago]"
  - job accepted → "Added [role] at [company] — [time ago]"
  - company_research populated → "Researched [company] — [time ago]"
  - status changed → "[company] moved to [status] — [time ago]"
- Color coded dot per entry type — info blue, success green, status change amber

---

### 18 Analytics Charts — Real Data

Wire the two dashboard charts to real data for current user.

**Logic:**

- Pipeline by Stage — COUNT of accepted jobs grouped by status (Accepted, Researched, Applied, Interviewing, Closed) from InsForge DB
- Match Score Distribution — match_score across accepted jobs, grouped into ranges: 50-60, 60-70, 70-80, 80-90, 90-100 (from InsForge DB, or PostHog job_found events if you prefer event-sourced)
- Both charts rendered with recharts
- Empty state shown for each chart when no data exists yet

---

## Phase 6 — Snags

### 19 Styling of CV and Cover Letter

Fix the generated CV PDF layout — headings currently overlap with body text, making the document look unpolished. Generation itself works; this is a layout and spacing fix only.

**Logic:**

- Audit @react-pdf/renderer styles in the resume generation pipeline
- Fix heading/body overlap — correct line height, margins, and section spacing so headings never collide with the text below them
- Ensure consistent vertical rhythm between sections (Personal Info, Summary, Work Experience, Education, Skills)
- Verify single-page layout still holds after spacing corrections
- Visual check against generated output before closing the snag

---

### 20 Joined CV + Cover Letter PDF

Generate a single combined PDF containing both the cover letter and the CV, so the user can send one file to the relevant party.

**Logic:**

- Cover letter rendered as the first page(s), CV following
- Both documents merged into one PDF buffer before upload
- Consistent styling across both — shared fonts, margins, and header treatment
- Single combined buffer uploaded to InsForge Storage
- Combined PDF URL saved to profiles table
- Download/send action delivers the one joined file

---

### 21 Shared Job Cache — Reuse Recent Searches Across Users

When a user searches a role, reuse matching jobs already in the DB that are less than 7 days old — including jobs originally discovered by other users — instead of always hitting the external APIs. This builds a large shared pool of jobs that any user can filter through and possibly catch something, while cutting API calls.

**Logic:**

- On a job search, first query the jobs table for cached matches:
  - title/role matches the search term (case insensitive)
  - location matches (or remote)
  - found_at within the last 7 days
  - regardless of which user originally discovered the job
- Treat the jobs table as a shared global pool — discovery is decoupled from ownership
- Each user gets their own scored, per-user view of a pooled job:
  - match_score, match_reason, matched_skills, missing_skills are scored against the requesting user's profile, not the original searcher's
  - a pooled job shown to a new user is scored fresh for that user before display
- Cache hit — return pooled jobs scored for the current user; skip or supplement the external API call
- Cache miss or thin results — fall through to live API discovery (Feature 10), then add new jobs to the shared pool
- Jobs older than 7 days are considered stale — excluded from cache reuse (left in DB for history, or pruned)

**Schema note:** the current jobs table ties a job to a single user_id. A shared pool needs either a separate canonical jobs table plus a per-user job_matches table (job + user + score), or a clear split between "discovered job" (global) and "user's match of that job" (per user). Decide before building — this affects RLS in Feature 04.

**PostHog events:** `cache_hit`, `cache_miss`

---

### 22 Multi-Source Job Discovery

Add job-search sources beyond Adzuna so the pool is broader, and prioritise sources when discovering jobs. Each source is normalised into the same job shape before scoring and saving.

**Logic:**

- Add one or more additional job-search APIs alongside Adzuna. Realistic free / keyed candidates to evaluate:
  - Jooble — keyed API, broad aggregation
  - Careerjet — free affiliate API
  - Findwork — developer-friendly, tech-focused
  - Reed — UK-heavy, free API key
  - USAJOBS — US government roles, free
  - (aggregators like Netrows for Indeed/LinkedIn coverage if budget allows)
- Source priority order — query higher-priority sources first; lower-priority sources fill gaps or run only on thin results
- Normalise every source's response into the common job shape: title, company, location, salary, description, redirect_url, source
- Extend the source field beyond 'search' | 'url' to identify provider: e.g. 'adzuna' | 'jooble' | 'careerjet' | 'url'
- Dedupe across sources before saving — same company + title + location collapses to one pooled job
- Score and save through the existing pipeline (Feature 10), into the shared pool (Feature 20)
- Per-source error isolation — one source failing must not break the whole search

**PostHog events:** `source_queried` — { source, resultCount }, `job_found` (extended with source)

---

### 23 Canonical Jobs Pool + Per-User Matches (Schema Split)

Split the single per-user jobs table into a shared canonical pool plus a per-user matches table, so jobs discovered by any user build a global database while each user keeps their own scoring and tracking. This is the schema foundation the shared cache (Feature 20) depends on.

**Logic:**

- New `jobs` table — canonical, global, no owner:
  - One row per real job post (deduped by company + title + location, or source + external id)
  - title, company, location, salary, description, redirect_url, source, found_at
  - No user_id, no per-user fields
- New `job_matches` table — per user, ties a user to a pooled job:
  - id, job_id (FK → jobs), user_id, match_score, match_reason, matched_skills, missing_skills, accepted, accepted_at, status, company_research, created_at
  - Unique on (job_id, user_id) — one match row per user per job
- Discovery writes the job to the canonical pool; scoring writes a job_matches row for the requesting user
- A pooled job shown to a new user gets a fresh job_matches row scored against that user's profile
- RLS: jobs pool is readable by all authenticated users (job ads are public); job_matches filtered by user_id — a user only ever sees their own scores, research, notes, and status
- 7-day staleness applies to the canonical jobs pool — jobs past 7 days are pruned (or flagged stale and excluded from cache reuse), which cascades cleanup of orphaned matches
- Migration note: Features 04, 10, 11, 13, 15, 16, 17 all reference the old single jobs table — update their queries to read the pool and write/read matches

**Schema note:** this supersedes the single jobs table in Feature 04. Nothing user-specific (score, reasoning, research, status) ever lives on the shared pool — it all lives in job_matches.

---

### 24 Agent-Friendly Job Intake API

Make the site agent-friendly — a coding agent (e.g. OpenClaw, Hermes, Codex) can send a job URL to a documented endpoint and kick off the full process (ingest → score → add to the user's dashboard) on the user's behalf, without driving the UI.

**Logic:**

- Public, documented intake endpoint: POST /api/agent/intake
  - Accepts a job post URL (and optional jobTitle/location hints)
  - Authenticated per user — API key or token tied to the user account, not a browser session
  - Runs the existing URL discovery path (source: 'url'): fetch the post, extract job fields, dedupe into the canonical pool (Feature 22), score against the user's profile, create a job_matches row, mark accepted so it lands on the dashboard
  - Returns structured JSON — job id, match score, dashboard URL — so the agent can report back or chain next steps
- Stable, machine-readable contract — predictable JSON in and out, documented field names, clear error shapes (bad URL, unreachable, extraction failed, auth failed)
- Idempotent — same URL for the same user returns the existing match instead of duplicating
- Rate limited and key-scoped per user, so an automated caller can't run away with API spend
- Optional: lightweight discovery doc (or .well-known / OpenAPI spec) describing the endpoint, so an agent can introspect how to call it

**Design principle:** treat agent callers as first-class clients. Every action a user can take from the UI to add and track a job should be reachable through a clean, authenticated, documented API surface — the UI and an external agent are just two clients of the same contract.

**PostHog events:** `agent_intake` — { userId, source: 'agent', host }

---

## Feature Count

| Phase                 | Features |
| --------------------- | -------- |
| Phase 1 — Foundation  | 4        |
| Phase 2 — Profile     | 4        |
| Phase 3 — Find Jobs   | 3        |
| Phase 4 — Job Details | 2        |
| Phase 5 — Dashboard   | 5        |
| Phase 6 - Snags       | x        |
| **Total**             | **22**   |
