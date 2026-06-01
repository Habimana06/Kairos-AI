export interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  organization: string;
  scoringWeights: {
    skills: number;
    experience: number;
    education: number;
    extras: number;
    soft_skills: number;
  };
  preferences: {
    defaultShortlistSize: 10 | 20;
    notifyEmail: boolean;
  };
}

export interface Job {
  _id: string;
  title: string;
  description: string;
  requirements: string;
  skillsRequired: string[];
  educationLevel: string;
  experienceYears: number;
  location: string;
  jobType: string;
  createdBy: string;
  createdAt: string;
}

export interface Applicant {
  _id: string;
  jobId: string;
  fullName: string;
  email: string;
  phone?: string;
  location?: string;
  talentProfileData: Record<string, unknown>;
  resumeText: string;
  resumeLink?: string;
  parsedResumeData: {
    skills: string[];
    education: { degree?: string; institution?: string; year?: string }[];
    experience: {
      title?: string;
      company?: string;
      duration?: string;
      highlights?: string[];
    }[];
    projects: { name?: string; description?: string; tech?: string[] }[];
    certifications: string[];
    summary: string;
  };
  sourceType: string;
  createdAt: string;
}

export interface CandidateScore {
  applicantId: Applicant | string;
  rank: number;
  matchScore: number;
  categoryScores: {
    skills: number;
    experience: number;
    education: number;
    extras: number;
    soft_skills: number;
  };
  strengths: string[];
  gaps: string[];
  riskFlags: string[];
  reasoning: string;
  recommendation: string;
  confidence: number;
  recruiterOverride?: "pending" | "approved" | "rejected";
}

export interface ScreeningResult {
  _id: string;
  jobId: Job | string;
  createdBy: string;
  shortlistedCount: number;
  jobSummary: string;
  scoringWeightsSnapshot: Record<string, number>;
  candidates: CandidateScore[];
  usedFallback?: boolean;
  geminiRawError?: string;
  createdAt: string;
}

export interface AuditLog {
  _id: string;
  actionType: string;
  performedBy: string;
  entityId?: string;
  description: string;
  metadata?: Record<string, unknown>;
  createdAt: string;
}
