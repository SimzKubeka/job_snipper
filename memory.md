# Memory - Database Schema

Last updated: 2026-06-09 21:26 +02:00

## What was built

- Completed Phase 1 / 04 Database Schema in InsForge.
- Created backend tables:
  - `profiles`
  - `agent_runs`
  - `jobs`
  - `agent_logs`
- Added RLS policies on all four tables using `auth.uid()` ownership:
  - `profiles.id = auth.uid()`
  - `agent_runs.user_id = auth.uid()`
  - `jobs.user_id = auth.uid()`
  - `agent_logs.user_id = auth.uid()`
- Added primary keys, foreign keys, check constraints, defaults, and query indexes for user-scoped reads, job sorting, run history, and logs.
- Added `profiles_set_updated_at` trigger via `public.set_updated_at()`.
- Created private InsForge storage bucket: `resumes`.
- Updated `context/progress-tracker.md`:
  - Last completed: Phase 1 / 04 Database Schema
  - Next: Phase 2 / 05 Profile Page - Full UI
- Updated `context/ui-registry.md` with a no-visible-UI entry for Feature 04.

## Decisions made

- Feature 04 was implemented directly through InsForge MCP infrastructure tools because it is backend setup, not app logic.
- Kept constrained text columns with CHECK constraints instead of Postgres enums for fields like status, source, experience level, and job type.
- Added `profiles.resume_pdf_key` in addition to `resume_pdf_url`, following current InsForge storage docs that say to persist both returned `url` and `key`.
- The `resumes` bucket is private. Future app logic should upload using user-scoped paths and save both returned storage values.
- Existing project uses Tailwind v4 despite the pasted InsForge overview mentioning Tailwind 3.4. No styling changed during Feature 04.

## Problems solved

- Confirmed the InsForge backend was empty before implementation: no tables and no storage buckets existed.
- Created the initial schema cleanly rather than patching around existing drift.
- Verified all four tables through InsForge schema inspection:
  - RLS enabled
  - user-owned policies present
  - indexes present
  - foreign keys present
  - check constraints present
- Verified backend metadata shows the private `resumes` bucket with zero objects.

## Current state

- Phase 1 Foundation is complete:
  - 01 Homepage
  - 02 Auth
  - 03 PostHog Initialization
  - 04 Database Schema
- The InsForge backend contains four empty app tables and one private storage bucket.
- `context/progress-tracker.md` points to Phase 2 / 05 Profile Page - Full UI as the next feature.
- No application code was changed during Feature 04.
- No tests were run for Feature 04 because the work was backend infrastructure plus context-document updates.
- The working tree already contains many previous uncommitted project changes from earlier features; do not revert them.

## Next session starts with

Start Phase 2 / 05 Profile Page - Full UI from `context/build-plan.md`.

Before implementing, read the required context files in AGENTS.md order. Because this is a UI feature, use `/architect` first if requested or if the feature feels complex, then build the profile page with mock data only. No save logic, resume upload logic, PDF generation, or GPT extraction belongs in Feature 05.

## Open questions

- Branding/name is still mixed: design assets and some UI labels use `JobPilot`, while project metadata and docs say `Job-Snipper`.
- InsForge OAuth `allowedRedirectUrls` is still empty in backend metadata; configure callback URLs if local OAuth rejects redirects.
