import * as z from "zod";

export const experienceSchema = z.object({
  role: z.string().default(""),
  company: z.string().default(""),
  duration: z.string().default(""),
  description: z.string().default("")
});

export const educationSchema = z.object({
  degree: z.string().default(""),
  institution: z.string().default(""),
  year: z.string().default("")
});

export const projectSchema = z.object({
  title: z.string().default(""),
  description: z.string().default(""),
  technologies: z.array(z.string()).default([])
});

export const parsedResumeSchema = z.object({
  name: z.string().default(""),
  email: z.string().default(""),
  phone: z.string().default(""),
  location: z.string().default(""),
  linkedin: z.string().default(""),
  github: z.string().default(""),
  portfolio: z.string().default(""),
  summary: z.string().default(""),
  skills: z.array(z.string()).default([]),
  experience: z.array(experienceSchema).default([]),
  education: z.array(educationSchema).default([]),
  projects: z.array(projectSchema).default([]),
  certifications: z.array(z.string()).default([])
});

export type ParsedResume = z.infer<typeof parsedResumeSchema>;
export type ExperienceItem = z.infer<typeof experienceSchema>;
export type EducationItem = z.infer<typeof educationSchema>;
export type ProjectItem = z.infer<typeof projectSchema>;
