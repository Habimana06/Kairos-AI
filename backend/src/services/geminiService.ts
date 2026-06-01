import { GoogleGenerativeAI } from "@google/generative-ai";
import { z } from "zod";
import type { IJob } from "../models/Job.js";
import type { IApplicant, ParsedResumeData, TalentProfileData } from "../models/Applicant.js";
import type { ScoringWeights } from "../models/User.js";

const RESUME_PARSE_PROMPT = `You are a resume parser for recruiters. Extract structured information from the raw resume text.

RULES:
- Output JSON ONLY. No markdown, no code fences.
- If a field is missing or unclear, use "unknown" for strings or empty arrays [].
- Do NOT invent employers, degrees, dates, or certifications not supported by the text.
- skills: list technical and professional skills mentioned.
- education: array of { degree, institution, year } — use "unknown" for missing parts.
- experience: array of { title, company, duration, highlights } — highlights are bullet strings from the resume.
- projects: array of { name, description, tech } where tech is string array.
- certifications: string array.
- summary: 2-4 sentence neutral summary based only on provided text.

Output schema:
{
  "skills": ["string"],
  "education": [{"degree":"string","institution":"string","year":"string"}],
  "experience": [{"title":"string","company":"string","duration":"string","highlights":["string"]}],
  "projects": [{"name":"string","description":"string","tech":["string"]}],
  "certifications": ["string"],
  "summary": "string"
}

RAW RESUME TEXT:
`;

const ParsedResumeZ = z.object({
  skills: z.array(z.string()).default([]),
  education: z
    .array(
      z.object({
        degree: z.string().optional(),
        institution: z.string().optional(),
        year: z.string().optional(),
      })
    )
    .default([]),
  experience: z
    .array(
      z.object({
        title: z.string().optional(),
        company: z.string().optional(),
        duration: z.string().optional(),
        highlights: z.array(z.string()).optional(),
      })
    )
    .default([]),
  projects: z
    .array(
      z.object({
        name: z.string().optional(),
        description: z.string().optional(),
        tech: z.array(z.string()).optional(),
      })
    )
    .default([]),
  certifications: z.array(z.string()).default([]),
  summary: z.string().default(""),
});

const CategoryScoresZ = z.object({
  skills: z.number(),
  experience: z.number(),
  education: z.number(),
  extras: z.number(),
  soft_skills: z.number(),
});

const ScreeningCandidateZ = z.object({
  applicantId: z.string(),
  rank: z.number(),
  matchScore: z.number(),
  categoryScores: CategoryScoresZ,
  strengths: z.array(z.string()).default([]),
  gaps: z.array(z.string()).default([]),
  riskFlags: z.array(z.string()).default([]),
  reasoning: z.string(),
  recommendation: z.enum(["STRONG_HIRE", "HIRE", "MAYBE", "PASS", "UNKNOWN"]).or(z.string()),
  confidence: z.number(),
});

const ScreeningOutputZ = z.object({
  job_summary: z.string(),
  shortlist_count: z.number(),
  scoring_weights: CategoryScoresZ,
  candidates: z.array(ScreeningCandidateZ),
});

export type ScreeningGeminiOutput = z.infer<typeof ScreeningOutputZ>;

function stripJsonFences(text: string): string {
  let t = text.trim();
  if (t.startsWith("```")) {
    t = t.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, "");
  }
  return t.trim();
}

function extractJsonObject(text: string): string {
  const cleaned = stripJsonFences(text);
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start === -1 || end === -1 || end <= start) return cleaned;
  return cleaned.slice(start, end + 1);
}

async function withTimeout<T>(p: Promise<T>, ms: number): Promise<T> {
  return await Promise.race([
    p,
    new Promise<T>((_, rej) =>
      setTimeout(() => rej(new Error("Gemini request timeout")), ms)
    ),
  ]);
}

async function retryGemini<T>(
  fn: () => Promise<T>,
  retries: number,
  delayMs: number
): Promise<T> {
  let last: unknown;
  for (let i = 0; i <= retries; i++) {
    try {
      return await fn();
    } catch (e) {
      last = e;
      if (i < retries) await new Promise((r) => setTimeout(r, delayMs * (i + 1)));
    }
  }
  throw last;
}

function getGeminiModelName(): string {
  const name = process.env.GEMINI_MODEL?.trim();
  return name && name.length > 0 ? name : "gemini-1.5-flash";
}

function getModel() {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error("GEMINI_API_KEY is not set");
  const genAI = new GoogleGenerativeAI(key);
  return genAI.getGenerativeModel({ model: getGeminiModelName() });
}

export async function parseResumeWithGemini(resumeText: string): Promise<ParsedResumeData> {
  const text = (resumeText || "").slice(0, 48000);
  if (!text.trim()) {
    return {
      skills: [],
      education: [],
      experience: [],
      projects: [],
      certifications: [],
      summary: "unknown",
    };
  }
  const model = getModel();
  const run = async () => {
    const result = await model.generateContent({
      contents: [{ role: "user", parts: [{ text: RESUME_PARSE_PROMPT + text }] }],
      generationConfig: { temperature: 0.2, maxOutputTokens: 4096 },
    });
    const out = result.response.text();
    const jsonStr = extractJsonObject(out);
    const parsed = JSON.parse(jsonStr);
    return ParsedResumeZ.parse(parsed);
  };
  try {
    const data = await withTimeout(retryGemini(run, 2, 800), 60000);
    return {
      skills: data.skills.map((s) => s || "unknown"),
      education: data.education.map((e) => ({
        degree: e.degree ?? "unknown",
        institution: e.institution ?? "unknown",
        year: e.year ?? "unknown",
      })),
      experience: data.experience.map((e) => ({
        title: e.title ?? "unknown",
        company: e.company ?? "unknown",
        duration: e.duration ?? "unknown",
        highlights: e.highlights ?? [],
      })),
      projects: data.projects.map((p) => ({
        name: p.name ?? "unknown",
        description: p.description ?? "unknown",
        tech: p.tech ?? [],
      })),
      certifications: data.certifications,
      summary: data.summary || "unknown",
    };
  } catch {
    return {
      skills: [],
      education: [],
      experience: [],
      projects: [],
      certifications: [],
      summary: "unknown",
    };
  }
}

function buildScreeningUserPrompt(
  job: IJob,
  applicants: IApplicant[],
  weights: ScoringWeights,
  shortlistCount: 10 | 20
): string {
  const jobBlock = {
    title: job.title,
    description: job.description,
    requirements: job.requirements,
    skillsRequired: job.skillsRequired,
    educationLevel: job.educationLevel,
    experienceYears: job.experienceYears,
    location: job.location,
    jobType: job.jobType,
  };
  const apps = applicants.map((a) => ({
    applicantId: String(a._id),
    fullName: a.fullName,
    email: a.email,
    phone: a.phone,
    location: a.location,
    sourceType: a.sourceType,
    talentProfileData: a.talentProfileData as TalentProfileData,
    parsedResumeData: a.parsedResumeData,
    resumeTextExcerpt: (a.resumeText || "").slice(0, 4000),
  }));
  return `You are an expert technical recruiter assistant. Rank and evaluate applicants for the job.

SCORING WEIGHTS (percent of total match score — categoryScores should reflect weighted subscores out of these maxima):
- skills: ${weights.skills}% of total (categoryScores.skills 0-${weights.skills})
- experience: ${weights.experience}% (0-${weights.experience})
- education: ${weights.education}% (0-${weights.education})
- extras: ${weights.extras}% (0-${weights.extras}) — certifications, projects, languages, portfolio
- soft_skills: ${weights.soft_skills}% (0-${weights.soft_skills}) — communication/leadership signals from text only

RULES:
- Output JSON ONLY. No markdown.
- shortlist_count must be ${shortlistCount}.
- Include ONLY the top ${shortlistCount} candidates in the "candidates" array, sorted by rank ascending (best first).
- matchScore is 0-100 (weighted total). Sum of categoryScores fields should approximately equal matchScore.
- Use applicantId exactly as provided in input.
- strengths, gaps, riskFlags: short recruiter-friendly bullet strings.
- reasoning: 3-5 sentences, neutral tone, cite evidence from profile/resume; use "unknown" if data missing.
- recommendation: one of STRONG_HIRE, HIRE, MAYBE, PASS, UNKNOWN.
- confidence: 0-1 based on evidence quality.
- Do NOT fabricate employers, degrees, or employers not in the data.
- If information is missing, say "unknown" in reasoning/gaps rather than inventing.

JOB:
${JSON.stringify(jobBlock)}

APPLICANTS:
${JSON.stringify(apps)}

Return JSON exactly in this shape:
{
  "job_summary": "string",
  "shortlist_count": ${shortlistCount},
  "scoring_weights": {
    "skills": ${weights.skills},
    "experience": ${weights.experience},
    "education": ${weights.education},
    "extras": ${weights.extras},
    "soft_skills": ${weights.soft_skills}
  },
  "candidates": [
    {
      "applicantId": "string",
      "rank": 1,
      "matchScore": 95,
      "categoryScores": {
        "skills": 38,
        "experience": 28,
        "education": 14,
        "extras": 10,
        "soft_skills": 5
      },
      "strengths": ["string"],
      "gaps": ["string"],
      "riskFlags": ["string"],
      "reasoning": "string",
      "recommendation": "STRONG_HIRE",
      "confidence": 0.92
    }
  ]
}`;
}

function normalizeRecommendation(
  r: string
): "STRONG_HIRE" | "HIRE" | "MAYBE" | "PASS" | "UNKNOWN" {
  const u = (r || "").toUpperCase();
  if (u === "STRONG_HIRE" || u === "HIRE" || u === "MAYBE" || u === "PASS" || u === "UNKNOWN")
    return u as "STRONG_HIRE" | "HIRE" | "MAYBE" | "PASS" | "UNKNOWN";
  return "UNKNOWN";
}

function fallbackScreening(
  job: IJob,
  applicants: IApplicant[],
  weights: ScoringWeights,
  shortlistCount: 10 | 20
): ScreeningGeminiOutput {
  const jobSkills = new Set(
    (job.skillsRequired || []).map((s) => s.toLowerCase().trim()).filter(Boolean)
  );
  const scored = applicants.map((a) => {
    const profileSkillNames = ((a.talentProfileData?.skills as Array<{ name?: string }> | undefined) || [])
      .map((s) => (typeof s?.name === "string" ? s.name : ""))
      .filter(Boolean);
    const profSkills = [
      ...(a.parsedResumeData?.skills || []),
      ...profileSkillNames,
    ].map((s) => s.toLowerCase());
    let skillHits = 0;
    jobSkills.forEach((js) => {
      if (profSkills.some((ps) => ps.includes(js) || js.includes(ps))) skillHits++;
    });
    const skillRatio = jobSkills.size ? skillHits / jobSkills.size : 0.5;
    const yearsFromSkills = ((a.talentProfileData?.skills as Array<{ yearsOfExperience?: number }> | undefined) || [])
      .map((s) => Number(s.yearsOfExperience || 0))
      .reduce((m, n) => (n > m ? n : m), 0);
    const years = yearsFromSkills || (a.parsedResumeData?.experience?.length || 0);
    const expRatio = Math.min(1, years / Math.max(1, job.experienceYears || 1));
    const eduBonus = /bachelor|master|phd|b\.?s\.?c|m\.?s\.?c/i.test(
      JSON.stringify(a.parsedResumeData?.education || [])
    )
      ? 1
      : 0.6;
    const extras =
      (a.parsedResumeData?.certifications?.length || 0) +
      (a.parsedResumeData?.projects?.length || 0) * 0.5;
    const extrasCap = Math.min(1, extras / 5);
    const soft = 0.5;

    const cs = {
      skills: Math.round(weights.skills * skillRatio),
      experience: Math.round(weights.experience * expRatio),
      education: Math.round(weights.education * eduBonus * 0.85),
      extras: Math.round(weights.extras * extrasCap),
      soft_skills: Math.round(weights.soft_skills * soft),
    };
    const matchScore = Math.min(
      100,
      cs.skills + cs.experience + cs.education + cs.extras + cs.soft_skills
    );
    return { applicant: a, matchScore, categoryScores: cs };
  });
  scored.sort((a, b) => b.matchScore - a.matchScore);
  const top = scored.slice(0, shortlistCount);
  const candidates = top.map((s, i) => ({
    applicantId: String(s.applicant._id),
    rank: i + 1,
    matchScore: s.matchScore,
    categoryScores: s.categoryScores,
    strengths: [
      `Skill overlap with role: ${jobSkills.size ? "computed from keywords" : "limited job keywords"}`,
      s.applicant.parsedResumeData?.summary
        ? "Resume summary available for review"
        : "unknown",
    ],
    gaps: [
      !s.applicant.resumeText && !s.applicant.parsedResumeData?.skills?.length
        ? "Limited resume content"
        : "Verify fit in interview",
    ],
    riskFlags:
      s.matchScore < 40 ? ["Low match score — manual review recommended"] : [],
    reasoning: `Fallback heuristic ranking: matchScore ${s.matchScore} based on keyword overlap, experience proxy, and education signals. Gemini was unavailable or failed; recruiter should validate.`,
    recommendation: (s.matchScore >= 75
      ? "HIRE"
      : s.matchScore >= 55
        ? "MAYBE"
        : "PASS") as "HIRE" | "MAYBE" | "PASS",
    confidence: 0.35,
  }));
  return {
    job_summary: `${job.title}: ${(job.description || "").slice(0, 280)}… (fallback summary)`,
    shortlist_count: shortlistCount,
    scoring_weights: {
      skills: weights.skills,
      experience: weights.experience,
      education: weights.education,
      extras: weights.extras,
      soft_skills: weights.soft_skills,
    },
    candidates,
  };
}

export async function screenApplicantsWithGemini(
  job: IJob,
  applicants: IApplicant[],
  weights: ScoringWeights,
  shortlistCount: 10 | 20
): Promise<{ output: ScreeningGeminiOutput; usedFallback: boolean; error?: string }> {
  const userPrompt = buildScreeningUserPrompt(job, applicants, weights, shortlistCount);
  try {
    const model = getModel();
    const run = async () => {
      const result = await model.generateContent({
        contents: [{ role: "user", parts: [{ text: userPrompt }] }],
        generationConfig: { temperature: 0.35, maxOutputTokens: 8192 },
      });
      return result.response.text();
    };
    const raw = await withTimeout(retryGemini(run, 2, 1200), 90000);
    const jsonStr = extractJsonObject(raw);
    const parsed = JSON.parse(jsonStr);
    const validated = ScreeningOutputZ.parse(parsed);
    const fixed = {
      ...validated,
      shortlist_count: shortlistCount,
      scoring_weights: {
        skills: weights.skills,
        experience: weights.experience,
        education: weights.education,
        extras: weights.extras,
        soft_skills: weights.soft_skills,
      },
      candidates: validated.candidates
        .filter((c) => applicants.some((a) => String(a._id) === c.applicantId))
        .slice(0, shortlistCount)
        .map((c, i) => ({
          ...c,
          rank: i + 1,
          recommendation: normalizeRecommendation(String(c.recommendation)),
        })),
    };
    if (fixed.candidates.length === 0) {
      throw new Error("No valid candidates in Gemini output");
    }
    return { output: fixed, usedFallback: false };
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    return {
      output: fallbackScreening(job, applicants, weights, shortlistCount),
      usedFallback: true,
      error: msg,
    };
  }
}

export { RESUME_PARSE_PROMPT, buildScreeningUserPrompt, getGeminiModelName };
