import * as z from "zod";

export const atsRecommendationSchema = z.object({
  title: z.string().default(""),
  description: z.string().default("")
});

export const atsAnalysisSchema = z.object({
  score: z.number().min(0).max(100).default(0),
  matchingSkills: z.array(z.string()).default([]),
  missingSkills: z.array(z.string()).default([]),
  keywordCoverage: z.number().min(0).max(100).default(0),
  strengths: z.array(z.string()).default([]),
  weaknesses: z.array(z.string()).default([]),
  recommendations: z.array(atsRecommendationSchema).default([]),
  missingKeywords: z.array(z.string()).default([]),
  matchedKeywords: z.array(z.string()).default([])
});

export type AtsAnalysis = z.infer<typeof atsAnalysisSchema>;
export type AtsRecommendation = z.infer<typeof atsRecommendationSchema>;
