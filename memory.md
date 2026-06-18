# Memory — Feature 18 Review + Fix

Last updated: 2026-06-18 (session end)

## What was built

All of Phase 5 Dashboard is complete (Features 14–18). The work below summarises what happened since the last memory save (Features 17 and 18 were built in a prior session; this session reviewed and fixed Feature 18):

**Feature 17 — Recent Activity Real Data**
- `lib/dashboard-jobs.ts` — added `getRecentDashboardActivity()`, merges agent_run completions, job accepts, company research timestamps, and stage-change timestamps into a unified sorted feed.
- `components/dashboard/RecentActivityCard.tsx` — now renders real data passed from the server component.
- `migrations/add_dashboard_activity_timestamps.sql` — adds `jobs.application_stage_changed_at` and `jobs.company_researched_at` columns with indexes.

**Feature 18 — Analytics Charts Real Data**
- `lib/dashboard-jobs.ts` — added `getDashboardChartsData()`: groups accepted jobs by `application_stage` for Pipeline by Stage, and buckets `match_score` into five ranges for Match Score Distribution.
- `components/dashboard/DashboardCharts.tsx` — new `"use client"` component using Recharts 3.8.1 with tokenized colors and per-chart empty states.
- `context/library-docs.md` and `context/code-standards.md` updated with Recharts guidance.

**Feature 18 review fix (this session)**
- `components/dashboard/DashboardCharts.tsx` line 30 — corrected `"60-70%"` bar color from `var(--color-info-medium)` (blue) to `var(--color-warning)` (orange), matching the design system rule that scores 50–69 are orange.
- `context/architecture.md` — updated dashboard component names in the folder structure from the stale `StatsBar.tsx / RecentActivity.tsx / AnalyticsCharts.tsx` to the actual `DashboardStats.tsx / RecentActivityCard.tsx / DashboardCharts.tsx`.

## Decisions made

- Chart data is derived from the already-loaded `acceptedJobs` array in the dashboard server component rather than querying PostHog events. The build plan permitted both sources; the DB approach avoids a second async call and keeps the data consistent with the table.
- Pipeline by Stage and Match Score Distribution are both rendered inside the same `DashboardCharts.tsx` file. `ChartCard` is a private function, not an export — one public export per file rule is met.
- `getDashboardChartsData()` and `getDashboardStats()` live in `lib/dashboard-jobs.ts` as shared utilities. This was established in Feature 15 and carried forward.
- Match score bucket boundaries are inclusive-min / max-of-range-minus-one (e.g. 60–69 for "60-70%"). Scores below 50 are intentionally excluded from all buckets.

## Problems solved

- Design system color violation: "60-70%" match score bucket was using info-medium blue instead of warning orange. Fixed this session.
- Architecture doc drift: `architecture.md` listed old placeholder component names. Updated to reflect actual files.
- `npm run lint` and `npm run build` pass (pre-existing `agent/extractor.ts` eslint-disable warning is the only lint noise and is not related to Feature 18).

## Current state

- **Phase 5 Dashboard is fully complete** — Features 14 through 18 are done and reviewed.
- `/dashboard` renders: profile banner (real), stat cards (real), manual URL input (live), accepted-jobs table (real), Pipeline by Stage chart (real), Match Score Distribution chart (real), Recent Activity feed (real).
- `/dashboard/jobs/[id]` shows: real job details, company research dossier, application status card, apply actions.
- All known Feature 18 issues are resolved.

## Next session starts with

Implement **Feature 19 — Styling of CV and Cover Letter** from `context/build-plan.md`:
- Audit `@react-pdf/renderer` styles in the resume generation pipeline (`app/api/resume/generate/route.ts`)
- Fix heading/body overlap — correct line height, margins, and section spacing
- Ensure consistent vertical rhythm between sections (Personal Info, Summary, Work Experience, Education, Skills)
- Verify single-page layout still holds after spacing corrections
- Visual check against generated output before closing

## Open questions

- Job-specific CV/cover-letter persistence is still not defined (Feature 20 addresses combined CV + cover letter). The dashboard table still shows "Docs pending" until that exists.
- In-app Browser has been unavailable in every session (`iab` missing). Visual verification has been limited to build/lint and HTTP checks. Feature 19 requires a generated PDF output check — plan for this before closing the feature.
