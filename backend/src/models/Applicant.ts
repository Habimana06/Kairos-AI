import mongoose, { Schema, Document, Types } from "mongoose";

export type ApplicantSourceType =
  | "UMURAVA_PROFILE"
  | "CSV"
  | "EXCEL"
  | "PDF"
  | "LINK"
  | "MANUAL";

export interface TalentProfileData {
  firstName?: string;
  lastName?: string;
  email?: string;
  headline?: string;
  bio?: string;
  location?: string;
  skills?: { name: string; level: string; yearsOfExperience: number }[];
  languages?: { name: string; proficiency: string }[];
  experience?: {
    company: string;
    role: string;
    startDate: string;
    endDate: string;
    description: string;
    technologies: string[];
    isCurrent: boolean;
  }[];
  education?: {
    institution: string;
    degree: string;
    fieldOfStudy: string;
    startYear: number;
    endYear: number;
  }[];
  certifications?: { name: string; issuer: string; issueDate: string }[];
  projects?: {
    name: string;
    description: string;
    technologies: string[];
    role: string;
    link?: string;
    startDate: string;
    endDate: string;
  }[];
  availability?: { status: string; type: string; startDate?: string };
  socialLinks?: Record<string, string>;
  [key: string]: unknown;
}

export interface ParsedResumeData {
  skills: string[];
  education: { degree?: string; institution?: string; year?: string }[];
  experience: { title?: string; company?: string; duration?: string; highlights?: string[] }[];
  projects: { name?: string; description?: string; tech?: string[] }[];
  certifications: string[];
  summary: string;
}

export interface IApplicant extends Document {
  jobId: Types.ObjectId;
  fullName: string;
  email: string;
  phone?: string;
  location?: string;
  talentProfileData: TalentProfileData;
  resumeText: string;
  resumeLink?: string;
  parsedResumeData: ParsedResumeData;
  sourceType: ApplicantSourceType;
  createdAt: Date;
}

const ParsedResumeDataSchema = new Schema<ParsedResumeData>(
  {
    skills: [{ type: String }],
    education: [
      {
        degree: String,
        institution: String,
        year: String,
      },
    ],
    experience: [
      {
        title: String,
        company: String,
        duration: String,
        highlights: [String],
      },
    ],
    projects: [
      {
        name: String,
        description: String,
        tech: [String],
      },
    ],
    certifications: [String],
    summary: { type: String, default: "" },
  },
  { _id: false }
);

const TalentProfileSchema = new Schema<TalentProfileData>(
  {
    headline: String,
    yearsExperience: Number,
    primaryDomain: String,
    skills: [String],
    certifications: [String],
    languages: [String],
    availability: String,
    salaryExpectation: String,
    portfolioUrl: String,
    linkedInUrl: String,
  },
  { strict: false, _id: false }
);

const ApplicantSchema = new Schema<IApplicant>(
  {
    jobId: { type: Schema.Types.ObjectId, ref: "Job", required: true, index: true },
    fullName: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, index: true },
    phone: { type: String, default: "" },
    location: { type: String, default: "" },
    talentProfileData: { type: TalentProfileSchema, default: () => ({}) },
    resumeText: { type: String, default: "" },
    resumeLink: { type: String, default: "" },
    parsedResumeData: { type: ParsedResumeDataSchema, default: () => ({ skills: [], education: [], experience: [], projects: [], certifications: [], summary: "" }) },
    sourceType: {
      type: String,
      enum: ["UMURAVA_PROFILE", "CSV", "EXCEL", "PDF", "LINK", "MANUAL"],
      required: true,
      index: true,
    },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

ApplicantSchema.index({ jobId: 1, createdAt: -1 });
ApplicantSchema.index({ jobId: 1, "parsedResumeData.skills": 1 });
ApplicantSchema.index({ jobId: 1, "talentProfileData.skills.name": 1 });

export const Applicant = mongoose.model<IApplicant>("Applicant", ApplicantSchema);
