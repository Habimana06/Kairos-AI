import { z } from "zod";
import { talentProfileDataSchema } from "./talentProfileSchema.js";

export const registerSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  password: z.string().min(8),
  organization: z.string().optional().default(""),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const jobCreateSchema = z.object({
  title: z.string().min(1),
  description: z.string().min(1),
  requirements: z.string().min(1),
  skillsRequired: z.array(z.string()).default([]),
  educationLevel: z.string().default("unknown"),
  experienceYears: z.coerce.number().min(0).default(0),
  location: z.string().default(""),
  jobType: z.string().default("full-time"),
});

export const manualApplicantSchema = z.object({
  jobId: z.string().min(1),
  fullName: z.string().min(1),
  email: z.string().email(),
  phone: z.string().optional().default(""),
  location: z.string().optional().default(""),
  resumeText: z.string().optional().default(""),
  resumeLink: z.string().optional().default(""),
});

export const structuredApplicantSchema = z.object({
  jobId: z.string().min(1),
  fullName: z.string().min(1),
  email: z.string().email(),
  phone: z.string().optional().default(""),
  location: z.string().optional().default(""),
  talentProfileData: talentProfileDataSchema,
  resumeText: z.string().optional().default(""),
});

export const screeningRunSchema = z.object({
  jobId: z.string().min(1),
  applicantIds: z.array(z.string()).min(1),
  shortlistCount: z.union([z.literal(10), z.literal(20)]).default(10),
});

export const settingsUpdateSchema = z.object({
  organization: z.string().optional(),
  scoringWeights: z
    .object({
      skills: z.number().min(0).max(100),
      experience: z.number().min(0).max(100),
      education: z.number().min(0).max(100),
      extras: z.number().min(0).max(100),
      soft_skills: z.number().min(0).max(100),
    })
    .optional(),
  preferences: z
    .object({
      defaultShortlistSize: z.union([z.literal(10), z.literal(20)]).optional(),
      notifyEmail: z.boolean().optional(),
    })
    .optional(),
});

export const recruiterOverrideSchema = z.object({
  screeningId: z.string().min(1),
  applicantId: z.string().min(1),
  status: z.enum(["approved", "rejected", "pending"]),
});
