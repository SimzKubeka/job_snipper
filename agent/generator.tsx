import type { ReactElement } from "react";
import { Document, Page, StyleSheet, Text, View, renderToBuffer } from "@react-pdf/renderer";

import { openrouter } from "@/lib/openrouter";
import type { ProfileRecord, WorkExperience } from "@/types/profile";

const GENERATION_MODEL = "google/gemini-2.5-pro";

// ── Public types ──────────────────────────────────────────────────────────────

export type GeneratorResult =
  | { success: true; buffer: Buffer }
  | { success: false; error: string };

// ── Internal types ────────────────────────────────────────────────────────────

type LLMContent = {
  summary: string;
  experience: Array<{ index: number; bullets: string[] }>;
};

type CoverLetterContent = {
  opening: string;
  body: string[];
  closing: string;
};

// ── Helpers ───────────────────────────────────────────────────────────────────

const MONTH_SHORT = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"] as const;
const MONTH_LONG  = ["January","February","March","April","May","June","July","August","September","October","November","December"] as const;

function formatDate(dateStr: string): string {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return "";
  return `${MONTH_SHORT[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}

function formatDegree(code: string): string {
  const map: Record<string, string> = {
    high_school: "High School Diploma",
    bachelors: "Bachelor's Degree",
    masters: "Master's Degree",
    doctorate: "Doctorate",
  };
  return map[code] ?? code;
}

function getInitials(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
}

function currentMonthYear(): string {
  const now = new Date();
  return `${MONTH_LONG[now.getMonth()]} ${now.getFullYear()}`;
}

function buildContactItems(profile: ProfileRecord): string[] {
  const items: string[] = [];
  if (profile.phone) items.push(profile.phone);
  if (profile.location) items.push(profile.location);
  if (profile.email) items.push(profile.email);
  if (profile.linkedin_url)
    items.push(profile.linkedin_url.replace(/^https?:\/\/(www\.)?/i, "").replace(/\/$/, ""));
  if (profile.portfolio_url)
    items.push(profile.portfolio_url.replace(/^https?:\/\/(www\.)?/i, "").replace(/\/$/, ""));
  return items;
}

function parseLLMJSON<T>(content: string): T {
  const cleaned = content.replace(/^```(?:json)?\n?/i, "").replace(/\n?```$/i, "").trim();
  try {
    return JSON.parse(cleaned) as T;
  } catch {
    const match = /\{[\s\S]*\}/.exec(cleaned);
    if (match) return JSON.parse(match[0]) as T;
    throw new Error("LLM response was not valid JSON");
  }
}

// ── Design tokens (PDF layer — hex values acceptable here) ───────────────────

const NAVY   = "#1e3a5f";
const ACCENT = "#2563eb";
const WHITE  = "#ffffff";
const DARK   = "#111827";
const BODY   = "#374151";
const MUTED  = "#6b7280";
const DIVIDER = "#e2e8f0";
const CHIP_BG = "#f1f5f9";

// ── Shared stylesheet ─────────────────────────────────────────────────────────

const s = StyleSheet.create({
  page: {
    fontFamily: "Helvetica",
    fontSize: 10,
    color: BODY,
    backgroundColor: WHITE,
    paddingBottom: 48,
  },

  // Header
  header: {
    backgroundColor: NAVY,
    paddingHorizontal: 48,
    paddingTop: 36,
    paddingBottom: 30,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  headerLeft: { flex: 1, paddingRight: 20 },
  name: { fontSize: 24, fontFamily: "Helvetica-Bold", color: WHITE, letterSpacing: 0.3 },
  headline: { fontSize: 11, color: "#93c5fd", marginTop: 4 },
  contactRow: { flexDirection: "row", flexWrap: "wrap", marginTop: 10 },
  contactItem: { fontSize: 8.5, color: "#cbd5e1" },
  contactSep: { fontSize: 8.5, color: "#475569", paddingHorizontal: 5 },

  // Initials circle
  circle: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: WHITE,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
    marginTop: 2,
  },
  initials: { fontSize: 20, fontFamily: "Helvetica-Bold", color: NAVY },

  // Body area
  bodyPad: { paddingHorizontal: 48, paddingTop: 28 },

  // Section
  section: { marginBottom: 22 },
  sectionHeadRow: { flexDirection: "row", alignItems: "center", marginBottom: 10 },
  sectionBar: { width: 3, height: 13, backgroundColor: ACCENT, borderRadius: 1, marginRight: 7 },
  sectionLabel: {
    fontSize: 8,
    fontFamily: "Helvetica-Bold",
    color: NAVY,
    letterSpacing: 1.4,
    textTransform: "uppercase",
    flex: 1,
  },
  sectionRule: { flex: 1, borderBottomWidth: 0.75, borderBottomColor: DIVIDER, marginLeft: 10, marginBottom: 1 },

  // Summary
  bodyText: { fontSize: 10, color: BODY, lineHeight: 1.65 },

  // Skills
  skillsWrap: { flexDirection: "row", flexWrap: "wrap" },
  chip: {
    backgroundColor: CHIP_BG,
    borderWidth: 0.75,
    borderColor: DIVIDER,
    borderRadius: 3,
    paddingHorizontal: 7,
    paddingVertical: 3,
    marginRight: 5,
    marginBottom: 5,
  },
  chipText: { fontSize: 9, color: DARK },

  // Work experience
  roleWrap: { marginBottom: 14 },
  roleTopRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" },
  roleTitle: { fontSize: 10.5, fontFamily: "Helvetica-Bold", color: DARK, flex: 1 },
  roleDates: { fontSize: 9, color: MUTED, flexShrink: 0, marginLeft: 8, marginTop: 1 },
  company: { fontSize: 9.5, color: "#4b5563", fontFamily: "Helvetica-Oblique", marginTop: 2, marginBottom: 5 },
  bullet: { fontSize: 9.5, color: BODY, lineHeight: 1.5, marginLeft: 4, marginBottom: 3 },

  // Education
  eduTopRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" },
  eduDegree: { fontSize: 10.5, fontFamily: "Helvetica-Bold", color: DARK, flex: 1 },
  eduYear: { fontSize: 9, color: MUTED, flexShrink: 0, marginLeft: 8, marginTop: 1 },
  eduInstitution: { fontSize: 9.5, color: "#4b5563", fontFamily: "Helvetica-Oblique", marginTop: 2 },

  // Cover letter
  letterDate: { fontSize: 10, color: MUTED, marginBottom: 18 },
  letterSalutation: { fontSize: 10, fontFamily: "Helvetica-Bold", color: DARK, marginBottom: 14 },
  letterPara: { fontSize: 10, color: BODY, lineHeight: 1.75, marginBottom: 13 },
  letterSignOff: { fontSize: 10, color: BODY, marginTop: 6, marginBottom: 14 },
  letterName: { fontSize: 11, fontFamily: "Helvetica-Bold", color: DARK },
  letterTitle: { fontSize: 9.5, color: MUTED, marginTop: 2 },
});

// ── Sub-components ────────────────────────────────────────────────────────────

function SectionHead({ label }: { label: string }): ReactElement {
  return (
    <View style={s.sectionHeadRow}>
      <View style={s.sectionBar} />
      <Text style={s.sectionLabel}>{label}</Text>
      <View style={s.sectionRule} />
    </View>
  );
}

function DocHeader({ profile }: { profile: ProfileRecord }): ReactElement {
  const items = buildContactItems(profile);
  return (
    <View style={s.header}>
      <View style={s.headerLeft}>
        <Text style={s.name}>{profile.full_name}</Text>
        {profile.current_title ? <Text style={s.headline}>{profile.current_title}</Text> : null}
        {items.length > 0 ? (
          <View style={s.contactRow}>
            {items.map((item, i) => (
              <View key={i} style={{ flexDirection: "row" }}>
                {i > 0 ? <Text style={s.contactSep}>·</Text> : null}
                <Text style={s.contactItem}>{item}</Text>
              </View>
            ))}
          </View>
        ) : null}
      </View>
      <View style={s.circle}>
        <Text style={s.initials}>{getInitials(profile.full_name)}</Text>
      </View>
    </View>
  );
}

// ── CV PDF ────────────────────────────────────────────────────────────────────

function ResumePDF(profile: ProfileRecord, llm: LLMContent): ReactElement {
  const hasSkills = profile.skills.length > 0;
  const hasWork   = profile.work_experience.length > 0;
  const hasEdu    = Boolean(profile.education.institutionName);

  return (
    <Document>
      <Page size="LETTER" style={s.page}>
        <DocHeader profile={profile} />
        <View style={s.bodyPad}>

          {/* Summary */}
          {llm.summary ? (
            <View style={s.section}>
              <SectionHead label="Professional Summary" />
              <Text style={s.bodyText}>{llm.summary}</Text>
            </View>
          ) : null}

          {/* Skills */}
          {hasSkills ? (
            <View style={s.section} wrap={false}>
              <SectionHead label="Core Skills" />
              <View style={s.skillsWrap}>
                {profile.skills.map((skill, i) => (
                  <View key={i} style={s.chip}>
                    <Text style={s.chipText}>{skill}</Text>
                  </View>
                ))}
              </View>
            </View>
          ) : null}

          {/* Work Experience */}
          {hasWork ? (
            <View style={s.section}>
              <SectionHead label="Work Experience" />
              {profile.work_experience.map((role: WorkExperience, idx: number) => {
                const entry   = llm.experience.find((e) => e.index === idx);
                const start   = formatDate(role.startDate);
                const end     = role.currentRole ? "Present" : formatDate(role.endDate);
                const range   = [start, end].filter(Boolean).join(" – ");
                return (
                  <View key={idx} style={s.roleWrap} wrap={false}>
                    <View style={s.roleTopRow}>
                      <Text style={s.roleTitle}>{role.roleTitle}</Text>
                      {range ? <Text style={s.roleDates}>{range}</Text> : null}
                    </View>
                    <Text style={s.company}>{role.companyName}</Text>
                    {(entry?.bullets ?? []).map((b, bi) => (
                      <Text key={bi} style={s.bullet}>{`▸  ${b}`}</Text>
                    ))}
                  </View>
                );
              })}
            </View>
          ) : null}

          {/* Education */}
          {hasEdu ? (
            <View style={s.section} wrap={false}>
              <SectionHead label="Education" />
              <View style={s.eduTopRow}>
                <View style={{ flex: 1 }}>
                  <Text style={s.eduDegree}>
                    {[
                      profile.education.highestDegree ? formatDegree(profile.education.highestDegree) : null,
                      profile.education.fieldOfStudy || null,
                    ].filter(Boolean).join(", ")}
                  </Text>
                  <Text style={s.eduInstitution}>{profile.education.institutionName}</Text>
                </View>
                {profile.education.graduationYear ? (
                  <Text style={s.eduYear}>{profile.education.graduationYear}</Text>
                ) : null}
              </View>
            </View>
          ) : null}

        </View>
      </Page>
    </Document>
  );
}

// ── Cover Letter PDF ──────────────────────────────────────────────────────────

function CoverLetterPDF(profile: ProfileRecord, content: CoverLetterContent): ReactElement {
  return (
    <Document>
      <Page size="LETTER" style={s.page}>
        <DocHeader profile={profile} />
        <View style={s.bodyPad}>
          <Text style={s.letterDate}>{currentMonthYear()}</Text>
          <Text style={s.letterSalutation}>Dear Hiring Manager,</Text>
          <Text style={s.letterPara}>{content.opening}</Text>
          {(content.body ?? []).map((para, i) => (
            <Text key={i} style={s.letterPara}>{para}</Text>
          ))}
          <Text style={s.letterPara}>{content.closing}</Text>
          <Text style={s.letterSignOff}>Sincerely,</Text>
          <Text style={s.letterName}>{profile.full_name}</Text>
          {profile.current_title ? <Text style={s.letterTitle}>{profile.current_title}</Text> : null}
        </View>
      </Page>
    </Document>
  );
}

// ── Prompts ───────────────────────────────────────────────────────────────────

function cvPrompt(profileJson: string): string {
  return `Generate professional resume content and return ONLY a JSON object:

{
  "summary": "2-3 sentence professional summary. First person. Reference years, top skills, current title.",
  "experience": [{ "index": 0, "bullets": ["Past-tense verb + achievement...", "..."] }]
}

Rules:
- summary: 2-3 sentences, first person, specific to this person.
- experience: for each entry (0-based index), 3-5 polished bullets starting with a strong past-tense action verb. Never invent facts. Empty array if no experience.

CANDIDATE:
${profileJson}`;
}

function coverLetterPrompt(profileJson: string): string {
  return `Write a professional cover letter and return ONLY a JSON object:

{
  "opening": "Opening paragraph — candidate introduction and genuine interest in their target field.",
  "body": ["First body paragraph — experience highlights.", "Second body paragraph — key skills and value."],
  "closing": "Closing paragraph — enthusiasm and openness to connect."
}

Rules:
- opening: 2-3 sentences, first person.
- body: exactly 2 paragraphs, 2-4 sentences each. Reference specific skills and experience. No invented facts.
- closing: 2-3 sentences.
- Match tone to cover_letter_tone if specified.

CANDIDATE:
${profileJson}`;
}

// ── Shared render helper ──────────────────────────────────────────────────────

async function toBuffer(element: ReactElement): Promise<Buffer> {
  return renderToBuffer(element as Parameters<typeof renderToBuffer>[0]) as Promise<Buffer>;
}

// ── Exports ───────────────────────────────────────────────────────────────────

export async function generateResumeFromProfile(
  profile: ProfileRecord,
): Promise<GeneratorResult> {
  try {
    const input = {
      full_name: profile.full_name,
      current_title: profile.current_title,
      years_experience: profile.years_experience,
      skills: profile.skills,
      industries: profile.industries,
      work_experience: profile.work_experience,
      education: profile.education,
      linkedin_url: profile.linkedin_url,
      portfolio_url: profile.portfolio_url,
      email: profile.email,
      phone: profile.phone,
      location: profile.location,
    };

    const res = await openrouter.chat.completions.create({
      model: GENERATION_MODEL,
      messages: [
        { role: "system", content: "You are a professional resume writer. Return ONLY valid JSON. No markdown." },
        { role: "user", content: cvPrompt(JSON.stringify(input, null, 2)) },
      ],
      temperature: 0.4,
    });

    const llm = parseLLMJSON<LLMContent>(res.choices[0]?.message?.content ?? "");
    if (!llm.summary) throw new Error("LLM returned empty summary");

    const buffer = await toBuffer(ResumePDF(profile, llm));
    return { success: true, buffer };
  } catch (error) {
    console.error("[agent/generator] cv", error);
    return { success: false, error: "Could not generate your resume. Please try again." };
  }
}

export async function generateCoverLetterFromProfile(
  profile: ProfileRecord,
): Promise<GeneratorResult> {
  try {
    const input = {
      full_name: profile.full_name,
      current_title: profile.current_title,
      years_experience: profile.years_experience,
      skills: profile.skills.slice(0, 12),
      industries: profile.industries,
      job_titles_seeking: profile.job_titles_seeking,
      remote_preference: profile.remote_preference,
      cover_letter_tone: profile.cover_letter_tone,
      work_experience: profile.work_experience.map((we) => ({
        companyName: we.companyName,
        roleTitle: we.roleTitle,
        currentRole: we.currentRole,
        responsibilities: we.responsibilities.slice(0, 400),
      })),
      email: profile.email,
      phone: profile.phone,
      location: profile.location,
      linkedin_url: profile.linkedin_url,
    };

    const res = await openrouter.chat.completions.create({
      model: GENERATION_MODEL,
      messages: [
        { role: "system", content: "You are a professional cover letter writer. Return ONLY valid JSON. No markdown." },
        { role: "user", content: coverLetterPrompt(JSON.stringify(input, null, 2)) },
      ],
      temperature: 0.5,
    });

    const content = parseLLMJSON<CoverLetterContent>(res.choices[0]?.message?.content ?? "");
    if (!content.opening) throw new Error("LLM returned empty cover letter");

    const buffer = await toBuffer(CoverLetterPDF(profile, content));
    return { success: true, buffer };
  } catch (error) {
    console.error("[agent/generator] cover-letter", error);
    return { success: false, error: "Could not generate your cover letter. Please try again." };
  }
}
