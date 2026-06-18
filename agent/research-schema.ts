import { z } from "zod";

export const fitMatrixRowSchema = z.object({
  requirement: z.string(),
  evidence: z.string(),
  confidence: z.enum(["strong", "partial", "gap"]),
});

export const qaSchema = z.object({
  question: z.string(),
  answer: z.string(),
});

export const questionToAskSchema = z.object({
  theme: z.string(),
  question: z.string(),
});

export const gapSchema = z.object({
  skill: z.string(),
  framingStrategy: z.string(),
});

export const techStackSchema = z.object({
  frontend: z.array(z.string()).default([]),
  backend: z.array(z.string()).default([]),
  infrastructure: z.array(z.string()).default([]),
  tools: z.array(z.string()).default([]),
  whatThisReveals: z.string().default(""),
});

export const prepPlanSchema = z.object({
  tonight: z.array(z.string()).default([]),
  tomorrowMorning: z.array(z.string()).default([]),
  inTheRoom: z.array(z.string()).default([]),
});

export const dossierSchema = z.object({
  coreMessages: z.array(z.string()).default([]),
  companyOneLiner: z.string().default(""),
  companyOverview: z.string().default(""),
  companySignals: z.array(z.string()).default([]),
  techStack: techStackSchema.default({ frontend: [], backend: [], infrastructure: [], tools: [], whatThisReveals: "" }),
  culture: z.array(z.string()).default([]),
  roleWhatTheyWant: z.string().default(""),
  roleResponsibilities: z.array(z.string()).default([]),
  roleSuccessAt6Months: z.string().default(""),
  fitMatrix: z.array(fitMatrixRowSchema).default([]),
  yourEdge: z.array(z.string()).default([]),
  gapsToAddress: z.array(gapSchema).default([]),
  yourStory: z.string().default(""),
  technicalQA: z.array(qaSchema).default([]),
  behaviouralQA: z.array(qaSchema).default([]),
  curveballs: z.array(qaSchema).default([]),
  questionsToAsk: z.array(questionToAskSchema).default([]),
  improvementIdeas: z.array(z.string()).default([]),
  prepPlan: prepPlanSchema.default({ tonight: [], tomorrowMorning: [], inTheRoom: [] }),
  sources: z.array(z.string()).default([]),
});

export type FitMatrixRow = z.infer<typeof fitMatrixRowSchema>;
export type QA = z.infer<typeof qaSchema>;
export type QuestionToAsk = z.infer<typeof questionToAskSchema>;
export type Gap = z.infer<typeof gapSchema>;
export type TechStack = z.infer<typeof techStackSchema>;
export type PrepPlan = z.infer<typeof prepPlanSchema>;
export type InterviewPrepDossier = z.infer<typeof dossierSchema>;
