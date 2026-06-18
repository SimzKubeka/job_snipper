import { openrouter } from "@/lib/openrouter";
import type { ExtractedProfile } from "@/types/profile";

// pdf-parse v2 class-based API: new PDFParse({ data: buffer }).getText()
// eslint-disable-next-line @typescript-eslint/no-require-imports, @typescript-eslint/no-unsafe-assignment
const { PDFParse } = require("pdf-parse") as {
  PDFParse: new (opts: { data: Buffer }) => { getText(): Promise<{ text: string }>; destroy(): Promise<void> };
};

const MIN_RESUME_TEXT_LENGTH = 100;
const EXTRACTION_MODEL = "google/gemini-2.5-pro";

export async function extractProfileFromPdf(
  pdfBuffer: Buffer,
): Promise<{ success: boolean; data?: ExtractedProfile; error?: string }> {
  try {
    const parser = new PDFParse({ data: pdfBuffer });
    const parsed = await parser.getText();
    await parser.destroy();
    const resumeText = parsed.text?.trim() ?? "";

    if (resumeText.length < MIN_RESUME_TEXT_LENGTH) {
      return {
        success: false,
        error: "Could not extract text from this PDF. Please try a different file.",
      };
    }

    const response = await openrouter.chat.completions.create({
      model: EXTRACTION_MODEL,
      messages: [
        {
          role: "system",
          content:
            "You are a resume parser. Extract structured information from resume text and return ONLY a valid JSON object. No markdown, no code blocks, no explanation — just raw JSON.",
        },
        {
          role: "user",
          content: buildExtractionPrompt(resumeText),
        },
      ],
      temperature: 0.1,
    });

    const content = response.choices[0]?.message?.content ?? "";
    const extracted = parseExtractionResponse(content);

    return { success: true, data: extracted };
  } catch (error) {
    console.error("[agent/extractor]", error);
    return {
      success: false,
      error: "Could not extract information from your resume. Please try again.",
    };
  }
}

function buildExtractionPrompt(resumeText: string): string {
  return `Extract all profile information from this resume and return ONLY a JSON object with exactly these fields:

{
  "full_name": "string",
  "phone": "string",
  "location": "city, country format e.g. New York, US",
  "current_title": "most recent job title",
  "experience_level": "one of: junior | mid | senior | lead — infer from years and seniority",
  "years_experience": number or null,
  "skills": ["array of technical and professional skills, deduplicated"],
  "industries": ["array of industries worked in e.g. FinTech, Healthcare"],
  "work_experience": [
    {
      "companyName": "string",
      "roleTitle": "string",
      "startDate": "YYYY-MM-DD or empty string if unknown",
      "endDate": "YYYY-MM-DD or empty string if current or unknown",
      "currentRole": true or false,
      "responsibilities": "bullet points each starting with - and separated by newlines"
    }
  ],
  "education": {
    "highestDegree": "one of: high_school | bachelors | masters | doctorate",
    "fieldOfStudy": "string",
    "institutionName": "string",
    "graduationYear": "YYYY string"
  },
  "linkedin_url": "string or empty string",
  "portfolio_url": "portfolio or GitHub URL or empty string"
}

Rules:
- Include up to 3 most recent work experience entries only.
- Use empty string for missing text fields, null for missing numbers, empty array for missing arrays.
- For work_experience, if the role is current set currentRole to true and endDate to empty string.
- For education, use the highest degree found. If no degree, use empty strings for all education fields.

RESUME TEXT:
${resumeText}`;
}

function parseExtractionResponse(content: string): ExtractedProfile {
  const cleaned = content
    .replace(/^```(?:json)?\n?/i, "")
    .replace(/\n?```$/i, "")
    .trim();

  try {
    return JSON.parse(cleaned) as ExtractedProfile;
  } catch {
    const match = /\{[\s\S]*\}/.exec(cleaned);

    if (match) {
      return JSON.parse(match[0]) as ExtractedProfile;
    }

    throw new Error("Extraction response was not valid JSON");
  }
}
