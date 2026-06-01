import { z } from "zod";

const ym = /^\d{4}-(0[1-9]|1[0-2])$/;
const ymd = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;

export const skillSchema = z.object({
  name: z.string().min(1),
  level: z.enum(["Beginner", "Intermediate", "Advanced", "Expert"]),
  yearsOfExperience: z.number().min(0).max(60),
});

export const languageSchema = z.object({
  name: z.string().min(1),
  proficiency: z.enum(["Basic", "Conversational", "Fluent", "Native"]),
});

export const experienceSchema = z.object({
  company: z.string().min(1),
  role: z.string().min(1),
  startDate: z.string().regex(ym, "startDate must be YYYY-MM"),
  endDate: z.string().regex(ym, "endDate must be YYYY-MM").or(z.literal("Present")),
  description: z.string().min(1),
  technologies: z.array(z.string().min(1)).default([]),
  isCurrent: z.boolean().default(false),
});

export const educationSchema = z.object({
  institution: z.string().min(1),
  degree: z.string().min(1),
  fieldOfStudy: z.string().min(1),
  startYear: z.number().int().min(1950).max(2100),
  endYear: z.number().int().min(1950).max(2100),
});

export const certificationSchema = z.object({
  name: z.string().min(1),
  issuer: z.string().min(1),
  issueDate: z.string().regex(ym, "issueDate must be YYYY-MM"),
});

export const projectSchema = z.object({
  name: z.string().min(1),
  description: z.string().min(1),
  technologies: z.array(z.string().min(1)).default([]),
  role: z.string().min(1),
  link: z.string().url().optional(),
  startDate: z.string().regex(ym, "startDate must be YYYY-MM"),
  endDate: z.string().regex(ym, "endDate must be YYYY-MM"),
});

export const availabilitySchema = z.object({
  status: z.enum(["Available", "Open to Opportunities", "Not Available"]),
  type: z.enum(["Full-time", "Part-time", "Contract"]),
  startDate: z.string().regex(ymd, "startDate must be YYYY-MM-DD").optional(),
});

export const socialLinksSchema = z
  .object({
    linkedin: z.string().url().optional(),
    github: z.string().url().optional(),
    portfolio: z.string().url().optional(),
  })
  .catchall(z.string().url().optional());

export const talentProfileDataSchema = z.object({
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  email: z.string().email(),
  headline: z.string().min(1),
  bio: z.string().optional(),
  location: z.string().min(1),
  skills: z.array(skillSchema).min(1),
  languages: z.array(languageSchema).default([]),
  experience: z.array(experienceSchema).min(1),
  education: z.array(educationSchema).min(1),
  certifications: z.array(certificationSchema).default([]),
  projects: z.array(projectSchema).min(1),
  availability: availabilitySchema,
  socialLinks: socialLinksSchema.optional(),
});

export type TalentProfileDataInput = z.infer<typeof talentProfileDataSchema>;
