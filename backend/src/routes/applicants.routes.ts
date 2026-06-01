import { Router, Response } from "express";
import multer from "multer";
import fs from "fs";
import os from "os";
import csv from "csv-parser";
import * as XLSX from "xlsx";
import pdfParse from "pdf-parse";
import { Applicant } from "../models/Applicant.js";
import { Job } from "../models/Job.js";
import {
  manualApplicantSchema,
  structuredApplicantSchema,
} from "../utils/validators.js";
import {
  talentProfileDataSchema,
  type TalentProfileDataInput,
} from "../utils/talentProfileSchema.js";
import { authMiddleware, loadUserMiddleware, AuthedRequest } from "../middleware/auth.js";
import { logAudit } from "../services/auditService.js";
import { parseResumeWithGemini } from "../services/geminiService.js";
import { fetchResumeFromLink } from "../services/resumeLinkFetcher.js";

const upload = multer({ dest: os.tmpdir(), limits: { fileSize: 15 * 1024 * 1024 } });
const router = Router();

router.use(authMiddleware, loadUserMiddleware);

async function assertJobOwner(jobId: string, userId: string): Promise<boolean> {
  const job = await Job.findOne({ _id: jobId, createdBy: userId });
  return !!job;
}

function pickAny(src: Record<string, unknown>, keys: string[]): string {
  for (const k of keys) {
    const v = src[k];
    if (v !== undefined && v !== null) {
      const s = String(v).trim();
      if (s) return s;
    }
  }
  return "";
}

function splitList(raw: string): string[] {
  return (raw || "")
    .split(/[,;|]/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function parseYear(raw: string, fallback: number): number {
  const n = Number(raw);
  return Number.isFinite(n) ? Math.trunc(n) : fallback;
}

function mapFlatRowToCanonicalProfile(row: Record<string, unknown>): TalentProfileDataInput {
  const firstName = pickAny(row, ["firstName", "First Name", "first_name"]);
  const lastName = pickAny(row, ["lastName", "Last Name", "last_name"]);
  const fullName = pickAny(row, ["fullName", "Full Name", "name", "Name"]);
  const derivedFirst = firstName || fullName.split(" ")[0] || "Unknown";
  const derivedLast = lastName || fullName.split(" ").slice(1).join(" ") || "Unknown";
  const email = pickAny(row, ["email", "Email"]);
  const headline = pickAny(row, ["headline", "Headline", "title", "Title"]) || "Professional";
  const bio = pickAny(row, ["bio", "Bio", "summary", "Summary"]);
  const location = pickAny(row, ["location", "Location", "city", "City"]) || "Unknown";

  const skillNames = splitList(pickAny(row, ["skills", "Skills"]));
  const levelRaw = pickAny(row, ["skillLevel", "skill_level", "Skill Level"]) || "Intermediate";
  const normalizedLevel =
    levelRaw === "Beginner" || levelRaw === "Advanced" || levelRaw === "Expert"
      ? levelRaw
      : "Intermediate";
  const yearsExperience = Number(
    pickAny(row, ["yearsExperience", "Years Experience", "years_of_experience"]) || 1
  );

  const certNames = splitList(pickAny(row, ["certifications", "certs", "Certifications"]));
  const languageNames = splitList(pickAny(row, ["languages", "Languages"])) || ["English"];
  const role = pickAny(row, ["role", "Role", "currentRole"]) || headline;
  const company = pickAny(row, ["company", "Company"]) || "Unknown";
  const startDate = pickAny(row, ["startDate", "Start Date", "expStart"]) || "2020-01";
  const endDate = pickAny(row, ["endDate", "End Date", "expEnd"]) || "Present";
  const degree = pickAny(row, ["degree", "Degree"]) || "Unknown";
  const institution = pickAny(row, ["institution", "Institution"]) || "Unknown";
  const fieldOfStudy = pickAny(row, ["fieldOfStudy", "Field of Study"]) || "Unknown";
  const eduStartYear = parseYear(pickAny(row, ["startYear", "Start Year", "eduStartYear"]), 2018);
  const eduEndYear = parseYear(pickAny(row, ["endYear", "End Year", "eduEndYear"]), 2022);
  const projectName = pickAny(row, ["projectName", "Project Name"]) || "Portfolio Project";
  const projectDescription =
    pickAny(row, ["projectDescription", "Project Description"]) || bio || "Project from profile";
  const availabilityStatus =
    pickAny(row, ["availabilityStatus", "Availability Status"]) || "Open to Opportunities";
  const availabilityType = pickAny(row, ["availabilityType", "Availability Type"]) || "Full-time";

  const canonical = {
    firstName: derivedFirst,
    lastName: derivedLast,
    email,
    headline,
    bio,
    location,
    skills: skillNames.map((name) => ({
      name,
      level: normalizedLevel as "Beginner" | "Intermediate" | "Advanced" | "Expert",
      yearsOfExperience: Number.isFinite(yearsExperience) ? yearsExperience : 1,
    })),
    languages: languageNames.map((name) => ({
      name,
      proficiency: "Fluent" as const,
    })),
    experience: [
      {
        company,
        role,
        startDate,
        endDate: endDate === "Present" ? "Present" : endDate,
        description: bio || "Imported from CSV/Excel profile",
        technologies: skillNames,
        isCurrent: endDate === "Present",
      },
    ],
    education: [
      {
        institution,
        degree,
        fieldOfStudy,
        startYear: eduStartYear,
        endYear: eduEndYear,
      },
    ],
    certifications: certNames.map((name) => ({
      name,
      issuer: "Unknown",
      issueDate: "2023-01",
    })),
    projects: [
      {
        name: projectName,
        description: projectDescription,
        technologies: skillNames,
        role,
        startDate: "2023-01",
        endDate: "2024-01",
      },
    ],
    availability: {
      status:
        availabilityStatus === "Available" ||
        availabilityStatus === "Open to Opportunities" ||
        availabilityStatus === "Not Available"
          ? availabilityStatus
          : "Open to Opportunities",
      type:
        availabilityType === "Part-time" || availabilityType === "Contract"
          ? availabilityType
          : "Full-time",
    },
    socialLinks: {
      linkedin: pickAny(row, ["linkedin", "LinkedIn"]),
      github: pickAny(row, ["github", "GitHub"]),
      portfolio: pickAny(row, ["portfolio", "Portfolio"]),
    },
  };

  return talentProfileDataSchema.parse(canonical);
}

router.post("/manual", async (req: AuthedRequest, res: Response) => {
  const body = manualApplicantSchema.parse(req.body);
  if (!(await assertJobOwner(body.jobId, String(req.userId)))) {
    res.status(404).json({ message: "Job not found" });
    return;
  }
  let parsed = {
    skills: [] as string[],
    education: [] as { degree?: string; institution?: string; year?: string }[],
    experience: [] as { title?: string; company?: string; duration?: string; highlights?: string[] }[],
    projects: [] as { name?: string; description?: string; tech?: string[] }[],
    certifications: [] as string[],
    summary: "",
  };
  if (body.resumeText?.trim()) {
    parsed = await parseResumeWithGemini(body.resumeText);
  }
  const applicant = await Applicant.create({
    jobId: body.jobId,
    fullName: body.fullName,
    email: body.email,
    phone: body.phone,
    location: body.location,
    talentProfileData: {},
    resumeText: body.resumeText || "",
    resumeLink: body.resumeLink || "",
    parsedResumeData: parsed,
    sourceType: "MANUAL",
  });
  await logAudit({
    actionType: "APPLICANT_CREATE",
    performedBy: req.userId!,
    entityId: String(applicant._id),
    description: `Manual applicant ${applicant.fullName} for job ${body.jobId}`,
  });
  res.status(201).json(applicant);
});

router.post("/structured", async (req: AuthedRequest, res: Response) => {
  const body = structuredApplicantSchema.parse(req.body);
  if (!(await assertJobOwner(body.jobId, String(req.userId)))) {
    res.status(404).json({ message: "Job not found" });
    return;
  }
  const tp = body.talentProfileData as Record<string, unknown>;
  let parsed = {
    skills: [] as string[],
    education: [] as { degree?: string; institution?: string; year?: string }[],
    experience: [] as { title?: string; company?: string; duration?: string; highlights?: string[] }[],
    projects: [] as { name?: string; description?: string; tech?: string[] }[],
    certifications: [] as string[],
    summary: "",
  };
  if (body.resumeText?.trim()) {
    parsed = await parseResumeWithGemini(body.resumeText);
  } else if (Array.isArray(tp.skills)) {
    const skills = (tp.skills as Array<{ name?: string }>)
      .map((s) => (typeof s?.name === "string" ? s.name.trim() : ""))
      .filter(Boolean);
    parsed = { ...parsed, skills };
  }
  const applicant = await Applicant.create({
    jobId: body.jobId,
    fullName: body.fullName,
    email: body.email,
    phone: body.phone,
    location: body.location,
    talentProfileData: body.talentProfileData,
    resumeText: body.resumeText || "",
    parsedResumeData: parsed,
    sourceType: "UMURAVA_PROFILE",
  });
  await logAudit({
    actionType: "APPLICANT_CREATE",
    performedBy: req.userId!,
    entityId: String(applicant._id),
    description: `Structured profile applicant ${applicant.fullName}`,
  });
  res.status(201).json(applicant);
});

function parseCsvFile(filePath: string): Promise<Record<string, string>[]> {
  return new Promise((resolve, reject) => {
    const rows: Record<string, string>[] = [];
    fs.createReadStream(filePath)
      .pipe(csv())
      .on("data", (row: Record<string, string>) => rows.push(row))
      .on("end", () => resolve(rows))
      .on("error", reject);
  });
}

router.post("/upload/csv", upload.single("file"), async (req: AuthedRequest, res: Response) => {
  const jobId = String(req.body.jobId || "");
  if (!jobId || !(await assertJobOwner(jobId, String(req.userId)))) {
    if (req.file?.path) fs.unlink(req.file.path, () => {});
    res.status(400).json({ message: "Invalid jobId" });
    return;
  }
  if (!req.file) {
    res.status(400).json({ message: "file required" });
    return;
  }
  try {
    const rows = await parseCsvFile(req.file.path);
    const created = [];
    for (const row of rows) {
      const fullName = row.fullName || row.name || row.FullName || "";
      const email = row.email || row.Email || "";
      if (!fullName || !email) continue;
      let talentProfileData: TalentProfileDataInput;
      try {
        talentProfileData = mapFlatRowToCanonicalProfile(row as Record<string, unknown>);
      } catch {
        continue;
      }
      const skillNames = talentProfileData.skills.map((s) => s.name).filter(Boolean);
      const applicant = await Applicant.create({
        jobId,
        fullName,
        email,
        phone: row.phone || "",
        location: row.location || "",
        talentProfileData,
        resumeText: row.resumeText || row.summary || "",
        parsedResumeData: {
          skills: skillNames,
          education: [],
          experience: [],
          projects: [],
          certifications: talentProfileData.certifications.map((c) => c.name).filter(Boolean),
          summary: row.summary || "",
        },
        sourceType: "CSV",
      });
      created.push(applicant);
    }
    await logAudit({
      actionType: "APPLICANT_CREATE",
      performedBy: req.userId!,
      entityId: jobId,
      description: `CSV upload: ${created.length} applicants`,
    });
    res.status(201).json({ count: created.length, applicants: created });
  } finally {
    fs.unlink(req.file.path, () => {});
  }
});

router.post("/upload/excel", upload.single("file"), async (req: AuthedRequest, res: Response) => {
  const jobId = String(req.body.jobId || "");
  if (!jobId || !(await assertJobOwner(jobId, String(req.userId)))) {
    if (req.file?.path) fs.unlink(req.file.path, () => {});
    res.status(400).json({ message: "Invalid jobId" });
    return;
  }
  if (!req.file) {
    res.status(400).json({ message: "file required" });
    return;
  }
  try {
    const wb = XLSX.readFile(req.file.path);
    const sheet = wb.Sheets[wb.SheetNames[0]];
    const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet);
    const created = [];
    for (const row of rows) {
      const fullName = String(row.fullName || row.name || row.FullName || "");
      const email = String(row.email || row.Email || "");
      if (!fullName || !email) continue;
      let talentProfileData: TalentProfileDataInput;
      try {
        talentProfileData = mapFlatRowToCanonicalProfile(row);
      } catch {
        continue;
      }
      const skillNames = talentProfileData.skills.map((s) => s.name).filter(Boolean);
      const applicant = await Applicant.create({
        jobId,
        fullName,
        email,
        phone: String(row.phone || ""),
        location: String(row.location || ""),
        talentProfileData,
        resumeText: String(row.resumeText || row.summary || ""),
        parsedResumeData: {
          skills: skillNames,
          education: [],
          experience: [],
          projects: [],
          certifications: talentProfileData.certifications.map((c) => c.name).filter(Boolean),
          summary: String(row.summary || ""),
        },
        sourceType: "EXCEL",
      });
      created.push(applicant);
    }
    await logAudit({
      actionType: "APPLICANT_CREATE",
      performedBy: req.userId!,
      entityId: jobId,
      description: `Excel upload: ${created.length} applicants`,
    });
    res.status(201).json({ count: created.length, applicants: created });
  } finally {
    fs.unlink(req.file.path, () => {});
  }
});

router.post(
  "/upload/resume-pdf",
  upload.single("file"),
  async (req: AuthedRequest, res: Response) => {
    const jobId = String(req.body.jobId || "");
    const fullName = String(req.body.fullName || "");
    const email = String(req.body.email || "");
    if (!jobId || !fullName || !email || !(await assertJobOwner(jobId, String(req.userId)))) {
      if (req.file?.path) fs.unlink(req.file.path, () => {});
      res.status(400).json({ message: "jobId, fullName, email required and job must exist" });
      return;
    }
    if (!req.file) {
      res.status(400).json({ message: "file required" });
      return;
    }
    try {
      const buf = fs.readFileSync(req.file.path);
      const pdfData = await pdfParse(buf);
      const resumeText = pdfData.text || "";
      const parsed = await parseResumeWithGemini(resumeText);
      const applicant = await Applicant.create({
        jobId,
        fullName,
        email,
        phone: String(req.body.phone || ""),
        location: String(req.body.location || ""),
        talentProfileData: {},
        resumeText,
        parsedResumeData: parsed,
        sourceType: "PDF",
      });
      await logAudit({
        actionType: "APPLICANT_CREATE",
        performedBy: req.userId!,
        entityId: String(applicant._id),
        description: `PDF resume applicant ${fullName}`,
      });
      res.status(201).json(applicant);
    } finally {
      fs.unlink(req.file.path, () => {});
    }
  }
);

router.post("/upload/resume-link", async (req: AuthedRequest, res: Response) => {
  const { jobId, fullName, email, resumeLink, phone, location } = req.body as Record<
    string,
    string
  >;
  if (!jobId || !fullName || !email || !resumeLink) {
    res.status(400).json({ message: "jobId, fullName, email, resumeLink required" });
    return;
  }
  if (!(await assertJobOwner(jobId, String(req.userId)))) {
    res.status(404).json({ message: "Job not found" });
    return;
  }

  let resumeText = `Resume link: ${resumeLink}`;
  let parsed = {
    skills: [] as string[],
    education: [] as { degree?: string; institution?: string; year?: string }[],
    experience: [] as { title?: string; company?: string; duration?: string; highlights?: string[] }[],
    projects: [] as { name?: string; description?: string; tech?: string[] }[],
    certifications: [] as string[],
    summary: "unknown",
  };

  try {
    const fetched = await fetchResumeFromLink(resumeLink);
    if (fetched.text.trim()) {
      resumeText = fetched.text.slice(0, 50000);
      parsed = await parseResumeWithGemini(resumeText);
    }
  } catch {
    /* keep stub content; recruiter can re-upload PDF or paste text */
  }

  const applicant = await Applicant.create({
    jobId,
    fullName,
    email,
    phone: phone || "",
    location: location || "",
    talentProfileData: {},
    resumeText,
    resumeLink,
    parsedResumeData: parsed,
    sourceType: "LINK",
  });
  await logAudit({
    actionType: "APPLICANT_CREATE",
    performedBy: req.userId!,
    entityId: String(applicant._id),
    description: `Resume link applicant ${fullName}`,
  });
  res.status(201).json(applicant);
});

router.get("/", async (req: AuthedRequest, res: Response) => {
  const jobIdFilter = req.query.jobId as string | undefined;
  const skill = req.query.skill as string | undefined;
  const jobs = await Job.find({ createdBy: req.userId });
  const jobIds = jobs.map((j) => j._id);
  const q: Record<string, unknown> = {};
  if (jobIdFilter) {
    const owns = jobs.some((j) => String(j._id) === jobIdFilter);
    if (!owns) {
      res.json([]);
      return;
    }
    q.jobId = jobIdFilter;
  } else {
    q.jobId = { $in: jobIds };
  }
  if (skill) {
    const esc = skill.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const re = new RegExp(esc, "i");
    q.$or = [
      { "parsedResumeData.skills": re },
      { "talentProfileData.skills.name": re },
    ];
  }
  const applicants = await Applicant.find(q).sort({ createdAt: -1 });
  res.json(applicants);
});

router.get("/:id", async (req: AuthedRequest, res: Response) => {
  const applicant = await Applicant.findById(req.params.id);
  if (!applicant) {
    res.status(404).json({ message: "Not found" });
    return;
  }
  const job = await Job.findOne({ _id: applicant.jobId, createdBy: req.userId });
  if (!job) {
    res.status(404).json({ message: "Not found" });
    return;
  }
  res.json(applicant);
});

export default router;
