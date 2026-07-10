import * as z from "zod";

export const interviewStartInputSchema = z.object({
  role: z.string().min(1, "Job role is required."),
  difficulty: z.enum(["easy", "medium", "hard"]).default("medium"),
  experience: z.string().default("mid"),
  resumeId: z.string().min(1, "Resume ID is required.")
});

export const interviewNextInputSchema = z.object({
  sessionId: z.string().min(1, "Session ID is required."),
  lastAnswer: z.string().default("")
});

export const interviewSubmitInputSchema = z.object({
  sessionId: z.string().min(1, "Session ID is required."),
  questionNumber: z.number().min(1).max(10),
  question: z.string().min(1, "Question text is required."),
  answer: z.string().default(""),
  duration: z.number().nonnegative().default(0)
});

export const interviewEvaluationSchema = z.object({
  overallScore: z.number().min(0).max(100),
  technical: z.number().min(0).max(100),
  communication: z.number().min(0).max(100),
  confidence: z.number().min(0).max(100),
  grammar: z.number().min(0).max(100),
  problemSolving: z.number().min(0).max(100),
  strengths: z.array(z.string()),
  weaknesses: z.array(z.string()),
  improvementPlan: z.array(z.string()),
  starFeedback: z.object({
    situation: z.string(),
    task: z.string(),
    action: z.string(),
    result: z.string()
  })
});

export type InterviewStartInput = z.infer<typeof interviewStartInputSchema>;
export type InterviewNextInput = z.infer<typeof interviewNextInputSchema>;
export type InterviewSubmitInput = z.infer<typeof interviewSubmitInputSchema>;
export type InterviewEvaluation = z.infer<typeof interviewEvaluationSchema>;
