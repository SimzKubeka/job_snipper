import type { ReactElement } from "react";
import { Document, Page, StyleSheet, Text, View, renderToBuffer } from "@react-pdf/renderer";

import type { FitMatrixRow, Gap, InterviewPrepDossier, QA, QuestionToAsk } from "./research-schema";

// ── Design tokens ──────────────────────────────────────────────────────────────
const NAVY   = "#0E1A2B";
const GOLD   = "#D4AF37";
const CREAM  = "#F4F0E1";
const BODY   = "#2D2D2D";
const WHITE  = "#FFFFFF";
const MUTED  = "#6B7280";
const DIVIDER = "#E5E7EB";
const SURFACE = "#F8FAFC";

// Callout tones
const INFO_BG  = "#EEF2FF"; const INFO_BDR  = "#6366F1";
const POS_BG   = "#F0FDF4"; const POS_BDR   = "#22C55E";
const WARN_BG  = "#FFF7ED"; const WARN_BDR  = "#F97316";
const CREAM_BG = CREAM;     const CREAM_BDR = "#C9A227";

// Confidence pill colours
const PILL: Record<FitMatrixRow["confidence"], { bg: string; text: string; label: string }> = {
  strong:  { bg: "#D1FAE5", text: "#065F46", label: "STRONG"  },
  partial: { bg: "#FEF3C7", text: "#92400E", label: "PARTIAL" },
  gap:     { bg: "#FEE2E2", text: "#991B1B", label: "GAP"     },
};

// ── Styles ─────────────────────────────────────────────────────────────────────
const s = StyleSheet.create({
  // Cover
  coverPage: {
    backgroundColor: NAVY,
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    padding: 60,
  },
  coverLabel: {
    fontSize: 8,
    fontFamily: "Helvetica-Bold",
    color: GOLD,
    letterSpacing: 2.5,
    textTransform: "uppercase",
    marginBottom: 20,
  },
  coverRole: {
    fontSize: 30,
    fontFamily: "Helvetica-Bold",
    color: WHITE,
    textAlign: "center",
    lineHeight: 1.25,
    marginBottom: 12,
  },
  coverCompany: {
    fontSize: 16,
    fontFamily: "Helvetica",
    color: "#93C5FD",
    textAlign: "center",
    marginBottom: 32,
  },
  coverDivider: {
    width: 60,
    borderBottomWidth: 1,
    borderBottomColor: GOLD,
    marginBottom: 32,
  },
  coverPreparedFor: {
    fontSize: 11,
    color: CREAM,
    textAlign: "center",
    marginBottom: 8,
  },
  coverDate: {
    fontSize: 9,
    color: MUTED,
    textAlign: "center",
  },

  // Content page
  contentPage: {
    fontFamily: "Helvetica",
    fontSize: 10,
    color: BODY,
    backgroundColor: WHITE,
    paddingTop: 36,
    paddingHorizontal: 48,
    paddingBottom: 64,
  },

  // Footer (fixed on every content page)
  footer: {
    position: "absolute",
    bottom: 22,
    left: 48,
    right: 48,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderTopWidth: 0.5,
    borderTopColor: DIVIDER,
    paddingTop: 7,
  },
  footerLeft:  { fontSize: 8, color: MUTED, fontFamily: "Helvetica" },
  footerRight: { fontSize: 8, color: MUTED, fontFamily: "Helvetica" },

  // Section spacing
  section: { marginBottom: 24 },
  sectionSpacer: { marginTop: 8 },

  // Section banner
  banner: { flexDirection: "row", marginBottom: 14, alignItems: "stretch" },
  bannerSquare: {
    width: 30,
    height: 30,
    backgroundColor: GOLD,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  bannerNum: {
    fontSize: 11,
    fontFamily: "Helvetica-Bold",
    color: WHITE,
  },
  bannerBar: {
    flex: 1,
    backgroundColor: NAVY,
    paddingHorizontal: 12,
    paddingVertical: 5,
    justifyContent: "center",
  },
  bannerTitle: {
    fontSize: 10,
    fontFamily: "Helvetica-Bold",
    color: WHITE,
    letterSpacing: 0.8,
    textTransform: "uppercase",
  },
  bannerSub: {
    fontSize: 8.5,
    color: "#93C5FD",
    marginTop: 2,
  },

  // Callout
  callout: {
    flexDirection: "row",
    marginBottom: 10,
    borderRadius: 3,
    overflow: "hidden",
  },
  calloutBorder: { width: 3, flexShrink: 0 },
  calloutBody:  { flex: 1, paddingHorizontal: 12, paddingVertical: 10 },
  calloutLabel: {
    fontSize: 7.5,
    fontFamily: "Helvetica-Bold",
    letterSpacing: 1.2,
    textTransform: "uppercase",
    marginBottom: 5,
  },
  calloutText: {
    fontSize: 10,
    lineHeight: 1.6,
    fontFamily: "Helvetica-Oblique",
  },

  // Body text
  para: { fontSize: 10, lineHeight: 1.65, color: BODY, marginBottom: 8 },
  paraItalic: { fontSize: 10, lineHeight: 1.65, color: BODY, fontFamily: "Helvetica-Oblique", marginBottom: 8 },
  label: { fontSize: 8.5, fontFamily: "Helvetica-Bold", color: NAVY, letterSpacing: 0.6, textTransform: "uppercase", marginBottom: 6, marginTop: 10 },

  // Bullet list
  bulletRow: { flexDirection: "row", marginBottom: 6, paddingRight: 8 },
  bulletDot: { width: 12, fontSize: 10, color: NAVY, flexShrink: 0 },
  bulletText: { flex: 1, fontSize: 10, color: BODY, lineHeight: 1.6 },
  greenDot: { width: 12, fontSize: 10, color: "#22C55E", flexShrink: 0, fontFamily: "Helvetica-Bold" },
  greenText: { flex: 1, fontSize: 10, color: BODY, lineHeight: 1.6, fontFamily: "Helvetica-Bold" },

  // Chips
  chipRow: { flexDirection: "row", flexWrap: "wrap", marginBottom: 6 },
  chip: {
    backgroundColor: SURFACE,
    borderWidth: 0.75,
    borderColor: DIVIDER,
    borderRadius: 3,
    paddingHorizontal: 7,
    paddingVertical: 3,
    marginRight: 5,
    marginBottom: 5,
  },
  chipText: { fontSize: 9, color: BODY },

  // Q&A block
  qaBlock: { marginBottom: 10 },
  qaQuestion: {
    backgroundColor: "#E8EEF7",
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  qaQuestionText: {
    fontSize: 10,
    fontFamily: "Helvetica-Bold",
    color: NAVY,
    lineHeight: 1.5,
  },
  qaAnswer: {
    flexDirection: "row",
    backgroundColor: WHITE,
    borderWidth: 0.5,
    borderColor: DIVIDER,
    borderTopWidth: 0,
  },
  qaStripe: { width: 3, backgroundColor: NAVY },
  qaAnswerBody: { flex: 1, paddingHorizontal: 12, paddingVertical: 8 },
  qaAnswerText: {
    fontSize: 10,
    lineHeight: 1.65,
    color: BODY,
  },

  // Fit matrix table
  tableHeader: {
    flexDirection: "row",
    backgroundColor: NAVY,
    paddingVertical: 7,
    paddingHorizontal: 10,
    marginBottom: 0,
  },
  tableHeaderText: {
    fontSize: 8.5,
    fontFamily: "Helvetica-Bold",
    color: WHITE,
    letterSpacing: 0.6,
    textTransform: "uppercase",
  },
  tableRow: {
    flexDirection: "row",
    paddingVertical: 7,
    paddingHorizontal: 10,
    borderBottomWidth: 0.5,
    borderBottomColor: DIVIDER,
  },
  tableRowAlt: { backgroundColor: SURFACE },
  tableCellReq:  { flex: 3, paddingRight: 8 },
  tableCellEvi:  { flex: 4, paddingRight: 8 },
  tableCellFit:  { flex: 2, alignItems: "flex-start" },
  tableCellText: { fontSize: 9.5, color: BODY, lineHeight: 1.55 },
  pill: {
    borderRadius: 3,
    paddingHorizontal: 6,
    paddingVertical: 2,
    alignSelf: "flex-start",
  },
  pillText: { fontSize: 7.5, fontFamily: "Helvetica-Bold", letterSpacing: 0.5 },

  // Gap item
  gapBlock: {
    marginBottom: 10,
    borderLeftWidth: 2,
    borderLeftColor: WARN_BDR,
    paddingLeft: 10,
    paddingVertical: 4,
  },
  gapSkill: { fontSize: 10, fontFamily: "Helvetica-Bold", color: BODY, marginBottom: 3 },
  gapStrategy: { fontSize: 10, lineHeight: 1.6, color: BODY, fontFamily: "Helvetica-Oblique" },

  // Prep plan columns
  prepCols: { flexDirection: "row", gap: 12 },
  prepCol: { flex: 1 },
  prepColLabel: {
    fontSize: 8.5,
    fontFamily: "Helvetica-Bold",
    color: WHITE,
    letterSpacing: 0.5,
    backgroundColor: NAVY,
    paddingHorizontal: 8,
    paddingVertical: 5,
    marginBottom: 8,
    textTransform: "uppercase",
  },

  // Source
  sourceText: { fontSize: 9, color: INFO_BDR, lineHeight: 1.6 },

  // Questions by theme
  themeLabel: {
    fontSize: 8.5,
    fontFamily: "Helvetica-Bold",
    color: NAVY,
    letterSpacing: 0.5,
    textTransform: "uppercase",
    marginTop: 10,
    marginBottom: 5,
  },
});

// ── Sub-components ─────────────────────────────────────────────────────────────

function SectionBanner({ num, title, sub }: { num: number; title: string; sub?: string }): ReactElement {
  return (
    <View style={s.banner}>
      <View style={s.bannerSquare}>
        <Text style={s.bannerNum}>{num}</Text>
      </View>
      <View style={s.bannerBar}>
        <Text style={s.bannerTitle}>{title}</Text>
        {sub ? <Text style={s.bannerSub}>{sub}</Text> : null}
      </View>
    </View>
  );
}

type CalloutTone = "info" | "positive" | "warning" | "cream";

function Callout({ label, text, tone = "info" }: { label: string; text: string; tone?: CalloutTone }): ReactElement {
  const bg   = tone === "positive" ? POS_BG   : tone === "warning" ? WARN_BG   : tone === "cream" ? CREAM_BG  : INFO_BG;
  const bdr  = tone === "positive" ? POS_BDR  : tone === "warning" ? WARN_BDR  : tone === "cream" ? CREAM_BDR : INFO_BDR;
  const clr  = tone === "positive" ? "#166534": tone === "warning" ? "#9A3412" : tone === "cream" ? "#78350F"  : "#3730A3";

  return (
    <View style={[s.callout, { backgroundColor: bg }]}>
      <View style={[s.calloutBorder, { backgroundColor: bdr }]} />
      <View style={s.calloutBody}>
        <Text style={[s.calloutLabel, { color: clr }]}>{label}</Text>
        <Text style={[s.calloutText, { color: BODY }]}>{text}</Text>
      </View>
    </View>
  );
}

function BulletList({ items }: { items: string[] }): ReactElement {
  return (
    <View>
      {items.map((item, i) => (
        <View key={i} style={s.bulletRow}>
          <Text style={s.bulletDot}>•</Text>
          <Text style={s.bulletText}>{item}</Text>
        </View>
      ))}
    </View>
  );
}

function GreenBulletList({ items }: { items: string[] }): ReactElement {
  return (
    <View>
      {items.map((item, i) => (
        <View key={i} style={s.bulletRow}>
          <Text style={s.greenDot}>✓</Text>
          <Text style={s.greenText}>{item}</Text>
        </View>
      ))}
    </View>
  );
}

function ChipGroup({ label, items }: { label: string; items: string[] }): ReactElement | null {
  if (items.length === 0) return null;
  return (
    <View>
      <Text style={s.label}>{label}</Text>
      <View style={s.chipRow}>
        {items.map((item, i) => (
          <View key={i} style={s.chip}>
            <Text style={s.chipText}>{item}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

function QABlock({ qa, stripe = NAVY }: { qa: QA; stripe?: string }): ReactElement {
  return (
    <View style={s.qaBlock} wrap={false}>
      <View style={s.qaQuestion}>
        <Text style={s.qaQuestionText}>{qa.question}</Text>
      </View>
      <View style={s.qaAnswer}>
        <View style={[s.qaStripe, { backgroundColor: stripe }]} />
        <View style={s.qaAnswerBody}>
          <Text style={s.qaAnswerText}>{qa.answer}</Text>
        </View>
      </View>
    </View>
  );
}

function FitMatrix({ rows }: { rows: FitMatrixRow[] }): ReactElement {
  return (
    <View>
      <View style={s.tableHeader}>
        <View style={s.tableCellReq}><Text style={s.tableHeaderText}>Requirement</Text></View>
        <View style={s.tableCellEvi}><Text style={s.tableHeaderText}>Your evidence</Text></View>
        <View style={s.tableCellFit}><Text style={s.tableHeaderText}>Fit</Text></View>
      </View>
      {rows.map((row, i) => {
        const p = PILL[row.confidence];
        return (
          <View key={i} style={[s.tableRow, i % 2 === 1 ? s.tableRowAlt : {}]} wrap={false}>
            <View style={s.tableCellReq}><Text style={s.tableCellText}>{row.requirement}</Text></View>
            <View style={s.tableCellEvi}><Text style={s.tableCellText}>{row.evidence}</Text></View>
            <View style={s.tableCellFit}>
              <View style={[s.pill, { backgroundColor: p.bg }]}>
                <Text style={[s.pillText, { color: p.text }]}>{p.label}</Text>
              </View>
            </View>
          </View>
        );
      })}
    </View>
  );
}

function GapList({ gaps }: { gaps: Gap[] }): ReactElement {
  return (
    <View>
      {gaps.map((gap, i) => (
        <View key={i} style={s.gapBlock}>
          <Text style={s.gapSkill}>{gap.skill}</Text>
          <Text style={s.gapStrategy}>{gap.framingStrategy}</Text>
        </View>
      ))}
    </View>
  );
}

function QuestionsByTheme({ questions }: { questions: QuestionToAsk[] }): ReactElement {
  const byTheme = new Map<string, string[]>();
  for (const q of questions) {
    const list = byTheme.get(q.theme) ?? [];
    list.push(q.question);
    byTheme.set(q.theme, list);
  }

  return (
    <View>
      {Array.from(byTheme.entries()).map(([theme, qs]) => (
        <View key={theme}>
          <Text style={s.themeLabel}>{theme}</Text>
          <BulletList items={qs} />
        </View>
      ))}
    </View>
  );
}

// ── Document ───────────────────────────────────────────────────────────────────

function InterviewPrepDocument({
  dossier,
  candidateName,
  company,
  jobTitle,
  generatedAt,
}: {
  dossier: InterviewPrepDossier;
  candidateName: string;
  company: string;
  jobTitle: string;
  generatedAt: string;
}): ReactElement {
  const footerLabel = `${company} — ${jobTitle}`;

  const hasTechStack =
    dossier.techStack.frontend.length > 0 ||
    dossier.techStack.backend.length > 0 ||
    dossier.techStack.infrastructure.length > 0 ||
    dossier.techStack.tools.length > 0 ||
    !!dossier.techStack.whatThisReveals;

  const hasPrepPlan =
    dossier.prepPlan.tonight.length > 0 ||
    dossier.prepPlan.tomorrowMorning.length > 0 ||
    dossier.prepPlan.inTheRoom.length > 0;

  let sectionNum = 0;
  function n(): number { return ++sectionNum; }

  return (
    <Document>
      {/* ── Cover ── */}
      <Page size="A4" style={s.coverPage}>
        <Text style={s.coverLabel}>Interview Preparation Guide</Text>
        <Text style={s.coverRole}>{jobTitle}</Text>
        <Text style={s.coverCompany}>{company}</Text>
        <View style={s.coverDivider} />
        <Text style={s.coverPreparedFor}>Prepared for {candidateName}</Text>
        <Text style={s.coverDate}>Generated {generatedAt}</Text>
      </Page>

      {/* ── Content pages ── */}
      <Page size="A4" style={s.contentPage}>
        {/* Fixed footer on all content pages */}
        <View style={s.footer} fixed>
          <Text style={s.footerLeft}>{footerLabel}</Text>
          <Text
            style={s.footerRight}
            render={({ pageNumber, totalPages }) => `${pageNumber} / ${totalPages}`}
          />
        </View>

        {/* 1 — Core messages */}
        {dossier.coreMessages.length > 0 ? (
          <View style={s.section}>
            <SectionBanner num={n()} title="Three things to land" sub="Land these in every answer" />
            {dossier.coreMessages.map((msg, i) => (
              <Callout key={i} label={`Message ${i + 1}`} text={msg} tone="cream" />
            ))}
          </View>
        ) : null}

        {/* 2 — About the company */}
        <View style={s.section}>
          <SectionBanner num={n()} title="The company" />
          {dossier.companyOneLiner ? <Text style={[s.para, { fontFamily: "Helvetica-Bold", fontSize: 11 }]}>{dossier.companyOneLiner}</Text> : null}
          {dossier.companyOverview ? <Text style={s.para}>{dossier.companyOverview}</Text> : null}
          {dossier.companySignals.length > 0 ? (
            <View style={s.sectionSpacer}>
              <BulletList items={dossier.companySignals} />
            </View>
          ) : null}
        </View>

        {/* 3 — Tech stack */}
        {hasTechStack ? (
          <View style={s.section}>
            <SectionBanner num={n()} title="Tech stack" />
            <ChipGroup label="Frontend" items={dossier.techStack.frontend} />
            <ChipGroup label="Backend" items={dossier.techStack.backend} />
            <ChipGroup label="Infrastructure" items={dossier.techStack.infrastructure} />
            <ChipGroup label="Tools" items={dossier.techStack.tools} />
            {dossier.techStack.whatThisReveals ? (
              <View style={{ marginTop: 6 }}>
                <Callout label="What this reveals" text={dossier.techStack.whatThisReveals} tone="info" />
              </View>
            ) : null}
          </View>
        ) : null}

        {/* 4 — Culture (skip if thin) */}
        {dossier.culture.length > 0 ? (
          <View style={s.section}>
            <SectionBanner num={n()} title="Culture & working style" />
            <BulletList items={dossier.culture} />
          </View>
        ) : null}

        {/* 5 — Role decode */}
        <View style={s.section}>
          <SectionBanner num={n()} title="The role decoded" sub="What they're really looking for" />
          {dossier.roleWhatTheyWant ? <Text style={s.para}>{dossier.roleWhatTheyWant}</Text> : null}
          {dossier.roleResponsibilities.length > 0 ? (
            <View>
              <Text style={s.label}>Key responsibilities</Text>
              <BulletList items={dossier.roleResponsibilities} />
            </View>
          ) : null}
          {dossier.roleSuccessAt6Months ? (
            <View style={{ marginTop: 8 }}>
              <Callout label="Success at 6 months" text={dossier.roleSuccessAt6Months} tone="positive" />
            </View>
          ) : null}
        </View>

        {/* 6 — Fit matrix */}
        {dossier.fitMatrix.length > 0 ? (
          <View style={s.section}>
            <SectionBanner num={n()} title="Fit matrix" sub="How your profile maps to the requirements" />
            <FitMatrix rows={dossier.fitMatrix} />
          </View>
        ) : null}

        {/* 7 — Your edge */}
        {dossier.yourEdge.length > 0 ? (
          <View style={s.section}>
            <SectionBanner num={n()} title="Your edge" sub="Specific strengths for this role" />
            <GreenBulletList items={dossier.yourEdge} />
          </View>
        ) : null}

        {/* 8 — Gaps & framing */}
        {dossier.gapsToAddress.length > 0 ? (
          <View style={s.section}>
            <SectionBanner num={n()} title="Gaps & how to frame them" sub="Never bluff — reframe with adjacent experience" />
            <GapList gaps={dossier.gapsToAddress} />
          </View>
        ) : null}

        {/* 9 — Your 90-second pitch */}
        {dossier.yourStory ? (
          <View style={s.section}>
            <SectionBanner num={n()} title="Your 90-second pitch" sub="First-person — practise this out loud" />
            <Text style={[s.para, { fontFamily: "Helvetica-Oblique" }]}>{dossier.yourStory}</Text>
          </View>
        ) : null}

        {/* 10 — Technical Q&A */}
        {dossier.technicalQA.length > 0 ? (
          <View style={s.section} break>
            <SectionBanner num={n()} title="Technical Q&A" sub="Questions a real interviewer would ask for this role" />
            {dossier.technicalQA.map((qa, i) => <QABlock key={i} qa={qa} stripe={NAVY} />)}
          </View>
        ) : null}

        {/* 11 — Behavioural Q&A */}
        {dossier.behaviouralQA.length > 0 ? (
          <View style={s.section} break>
            <SectionBanner num={n()} title="Behavioural Q&A" sub="STAR answers using your real work history" />
            {dossier.behaviouralQA.map((qa, i) => <QABlock key={i} qa={qa} stripe={POS_BDR} />)}
          </View>
        ) : null}

        {/* 12 — Curveballs */}
        {dossier.curveballs.length > 0 ? (
          <View style={s.section}>
            <SectionBanner num={n()} title="Curveballs" sub="Character & judgement questions" />
            {dossier.curveballs.map((qa, i) => <QABlock key={i} qa={qa} stripe={WARN_BDR} />)}
          </View>
        ) : null}

        {/* 13 — Questions to ask them */}
        {dossier.questionsToAsk.length > 0 ? (
          <View style={s.section}>
            <SectionBanner num={n()} title="Questions to ask them" sub="Each references something specific from the research" />
            <QuestionsByTheme questions={dossier.questionsToAsk} />
          </View>
        ) : null}

        {/* 14 — Improvement ideas (senior+ only) */}
        {dossier.improvementIdeas.length > 0 ? (
          <View style={s.section}>
            <SectionBanner num={n()} title="Improvement ideas to raise" sub="Frame as collaborative discussion-openers, never criticism" />
            <Callout
              label="Use these to show initiative"
              text="Raise these as questions or observations, not prescriptions."
              tone="info"
            />
            <BulletList items={dossier.improvementIdeas} />
          </View>
        ) : null}

        {/* 15 — Preparation plan */}
        {hasPrepPlan ? (
          <View style={s.section}>
            <SectionBanner num={n()} title="Preparation plan" />
            <View style={s.prepCols}>
              {dossier.prepPlan.tonight.length > 0 ? (
                <View style={s.prepCol}>
                  <Text style={s.prepColLabel}>Tonight</Text>
                  <BulletList items={dossier.prepPlan.tonight} />
                </View>
              ) : null}
              {dossier.prepPlan.tomorrowMorning.length > 0 ? (
                <View style={s.prepCol}>
                  <Text style={s.prepColLabel}>Tomorrow morning</Text>
                  <BulletList items={dossier.prepPlan.tomorrowMorning} />
                </View>
              ) : null}
              {dossier.prepPlan.inTheRoom.length > 0 ? (
                <View style={s.prepCol}>
                  <Text style={s.prepColLabel}>In the room</Text>
                  <BulletList items={dossier.prepPlan.inTheRoom} />
                </View>
              ) : null}
            </View>
          </View>
        ) : null}

        {/* 16 — Sources */}
        {dossier.sources.length > 0 ? (
          <View style={s.section}>
            <SectionBanner num={n()} title="Sources" sub="Pages visited during research" />
            {dossier.sources.map((src, i) => (
              <Text key={i} style={s.sourceText}>{src}</Text>
            ))}
          </View>
        ) : null}
      </Page>
    </Document>
  );
}

// ── Public API ─────────────────────────────────────────────────────────────────

export async function renderPrepPdf(
  dossier: InterviewPrepDossier,
  candidateName: string,
  company: string,
  jobTitle: string,
): Promise<Buffer> {
  const generatedAt = new Date().toLocaleDateString("en-ZA", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  const element = (
    <InterviewPrepDocument
      candidateName={candidateName}
      company={company}
      dossier={dossier}
      generatedAt={generatedAt}
      jobTitle={jobTitle}
    />
  );

  return renderToBuffer(element as Parameters<typeof renderToBuffer>[0]) as Promise<Buffer>;
}
