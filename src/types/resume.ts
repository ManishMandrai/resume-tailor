export interface ResumeExperience {
  company: string;
  title: string;
  startDate: string;
  endDate: string;
  location?: string;
  bullets: string[];
}

export interface ResumeEducation {
  institution: string;
  degree: string;
  field?: string;
  graduationDate: string;
  gpa?: string;
}

export interface ResumeData {
  name: string;
  email: string;
  phone: string;
  location: string;
  linkedin?: string;
  website?: string;
  summary: string;
  experience: ResumeExperience[];
  education: ResumeEducation[];
  skills: string[];
}

export type TemplateId = "minimal" | "modern" | "corporate" | "bold";

export interface TemplateOption {
  id: TemplateId;
  name: string;
  description: string;
  bestFor: string;
  accent: string;
  suggested?: boolean;
}

export type AppStep =
  | "upload"
  | "describe"
  | "clarifying"
  | "processing"
  | "template"
  | "preview"
  | "interview";

// ATS Score shape
export interface ATSScore {
  overall: number; // 0–100
  keywordMatch: number;
  formatting: number;
  actionVerbs: number;
  quantification: number;
}

// Cover letter shape
export interface CoverLetterData {
  content: string; // full cover letter text
  wordCount: number;
}

// Interview question shape
export interface InterviewQuestion {
  question: string;
  category: "behavioral" | "technical" | "situational" | "role-specific";
  resumeBullet: string; // the bullet from their resume they should use as answer hook
  tip: string; // 1-sentence answer tip
}