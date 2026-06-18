-- Run via InsForge MCP: insforge.run-raw-sql
ALTER TABLE jobs ADD COLUMN IF NOT EXISTS interview_prep_pdf_url TEXT;
