import { type ParsedResume } from "../schemas/resume";

/**
 * Calculate a completion score out of 100 based on resume sections.
 */
export function calculateResumeScore(resume: ParsedResume): number {
  let score = 0;

  // 1. Contact Completeness (Max 20 points)
  if (resume.email) score += 5;
  if (resume.phone) score += 5;
  if (resume.linkedin) score += 5;
  if (resume.portfolio || resume.github) score += 5;

  // 2. Skills (Max 20 points)
  const skillsCount = resume.skills?.length || 0;
  if (skillsCount >= 8) {
    score += 20;
  } else if (skillsCount >= 4) {
    score += 12;
  } else if (skillsCount >= 1) {
    score += 5;
  }

  // 3. Experience (Max 30 points)
  const expCount = resume.experience?.length || 0;
  if (expCount >= 2) {
    score += 30;
  } else if (expCount === 1) {
    score += 15;
  }

  // 4. Education (Max 15 points)
  const eduCount = resume.education?.length || 0;
  if (eduCount >= 1) {
    score += 15;
  }

  // 5. Projects (Max 15 points)
  const projCount = resume.projects?.length || 0;
  if (projCount >= 2) {
    score += 15;
  } else if (projCount === 1) {
    score += 7;
  }

  return Math.min(score, 100);
}

export interface SuggestionItem {
  id: string;
  title: string;
  description: string;
  type: "warning" | "success";
}

/**
 * Generate a list of actionable suggestion items for the candidate.
 */
export function generateResumeSuggestions(resume: ParsedResume): SuggestionItem[] {
  const suggestions: SuggestionItem[] = [];

  // LinkedIn check
  if (!resume.linkedin || resume.linkedin.trim() === "") {
    suggestions.push({
      id: "linkedin",
      title: "Missing LinkedIn Profile",
      description: "Link a professional LinkedIn profile URL to build trust and network with recruiters.",
      type: "warning"
    });
  } else {
    suggestions.push({
      id: "linkedin",
      title: "Contact Info Check",
      description: "LinkedIn profile is properly linked and visible on your profile.",
      type: "success"
    });
  }

  // Portfolio check
  if (!resume.portfolio || resume.portfolio.trim() === "") {
    suggestions.push({
      id: "portfolio",
      title: "Missing Portfolio Website",
      description: "Include a personal portfolio or GitHub link to showcase interactive deployments and code repositories.",
      type: "warning"
    });
  }

  // Summary check
  if (!resume.summary || resume.summary.trim().length < 50) {
    suggestions.push({
      id: "summary",
      title: "Weak Profile Summary",
      description: "Your summary section is either missing or too brief. Expand it to outline target years of experience, core technologies, and professional achievements.",
      type: "warning"
    });
  }

  // Certifications check
  if (!resume.certifications || resume.certifications.length === 0) {
    suggestions.push({
      id: "certifications",
      title: "Missing Certifications",
      description: "Listing completions of specialized bootcamps or cloud certifications helps confirm technical capability.",
      type: "warning"
    });
  }

  // Skills count check
  if (!resume.skills || resume.skills.length < 5) {
    suggestions.push({
      id: "skills-depth",
      title: "Expand Technical Skills",
      description: "Your resume lists less than 5 technical skills. List additional frameworks, languages, or tools related to frontend/backend engineering.",
      type: "warning"
    });
  }

  return suggestions;
}
