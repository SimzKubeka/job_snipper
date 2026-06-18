-- Run via InsForge MCP: insforge.run-raw-sql
ALTER TABLE jobs ADD COLUMN IF NOT EXISTS application_stage_changed_at timestamptz;
ALTER TABLE jobs ADD COLUMN IF NOT EXISTS company_researched_at timestamptz;

CREATE INDEX IF NOT EXISTS jobs_user_stage_changed_at_idx
  ON jobs (user_id, application_stage_changed_at DESC)
  WHERE application_stage_changed_at IS NOT NULL;

CREATE INDEX IF NOT EXISTS jobs_user_company_researched_at_idx
  ON jobs (user_id, company_researched_at DESC)
  WHERE company_researched_at IS NOT NULL;

UPDATE jobs
SET company_researched_at = COALESCE(accepted_at, found_at)
WHERE company_research IS NOT NULL
  AND company_researched_at IS NULL;
