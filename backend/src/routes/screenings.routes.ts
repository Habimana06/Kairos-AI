import { Router, Response } from "express";
import { Types } from "mongoose";
import { ScreeningResult } from "../models/ScreeningResult.js";
import { Applicant } from "../models/Applicant.js";
import { Job } from "../models/Job.js";
import { screeningRunSchema, recruiterOverrideSchema } from "../utils/validators.js";
import { authMiddleware, loadUserMiddleware, AuthedRequest } from "../middleware/auth.js";
import { logAudit } from "../services/auditService.js";
import { screenApplicantsWithGemini } from "../services/geminiService.js";

const router = Router();

router.use(authMiddleware, loadUserMiddleware);

router.post("/run", async (req: AuthedRequest, res: Response) => {
  const body = screeningRunSchema.parse(req.body);
  const job = await Job.findOne({ _id: body.jobId, createdBy: req.userId });
  if (!job) {
    res.status(404).json({ message: "Job not found" });
    return;
  }
  const applicants = await Applicant.find({
    _id: { $in: body.applicantIds },
    jobId: job._id,
  });
  if (applicants.length === 0) {
    res.status(400).json({ message: "No valid applicants for this job" });
    return;
  }
  const weights = req.user!.scoringWeights;
  const { output, usedFallback, error } = await screenApplicantsWithGemini(
    job,
    applicants,
    weights,
    body.shortlistCount
  );
  const candidateDocs = output.candidates.map((c) => ({
    applicantId: new Types.ObjectId(c.applicantId),
    rank: c.rank,
    matchScore: c.matchScore,
    categoryScores: c.categoryScores,
    strengths: c.strengths,
    gaps: c.gaps,
    riskFlags: c.riskFlags,
    reasoning: c.reasoning,
    recommendation: c.recommendation,
    confidence: c.confidence,
    recruiterOverride: "pending" as const,
  }));
  const screening = await ScreeningResult.create({
    jobId: job._id,
    createdBy: req.userId!,
    shortlistedCount: body.shortlistCount,
    jobSummary: output.job_summary,
    scoringWeightsSnapshot: output.scoring_weights,
    candidates: candidateDocs,
    geminiRawError: error,
    usedFallback,
  });
  await logAudit({
    actionType: "SCREENING_RUN",
    performedBy: req.userId!,
    entityId: String(screening._id),
    description: `Screening run for job "${job.title}" (${body.shortlistCount} shortlist, ${applicants.length} applicants)`,
    metadata: { usedFallback, jobId: String(job._id) },
  });
  const populated = await ScreeningResult.findById(screening._id)
    .populate("jobId")
    .populate("candidates.applicantId");
  res.status(201).json(populated);
});

router.get("/", async (req: AuthedRequest, res: Response) => {
  const jobId = req.query.jobId as string | undefined;
  const q: Record<string, unknown> = { createdBy: req.userId };
  if (jobId) q.jobId = jobId;
  const list = await ScreeningResult.find(q)
    .sort({ createdAt: -1 })
    .populate("jobId")
    .limit(100);
  res.json(list);
});

router.get("/:id", async (req: AuthedRequest, res: Response) => {
  const doc = await ScreeningResult.findOne({
    _id: req.params.id,
    createdBy: req.userId,
  })
    .populate("jobId")
    .populate("candidates.applicantId");
  if (!doc) {
    res.status(404).json({ message: "Not found" });
    return;
  }
  res.json(doc);
});

router.delete("/:id", async (req: AuthedRequest, res: Response) => {
  const doc = await ScreeningResult.findOneAndDelete({
    _id: req.params.id,
    createdBy: req.userId,
  });
  if (!doc) {
    res.status(404).json({ message: "Not found" });
    return;
  }
  await logAudit({
    actionType: "SCREENING_DELETE",
    performedBy: req.userId!,
    entityId: String(doc._id),
    description: "Screening result deleted",
  });
  res.json({ ok: true });
});

router.patch("/:id/override", async (req: AuthedRequest, res: Response) => {
  const body = recruiterOverrideSchema.parse({
    ...req.body,
    screeningId: req.params.id,
  });
  const screening = await ScreeningResult.findOne({
    _id: body.screeningId,
    createdBy: req.userId,
  });
  if (!screening) {
    res.status(404).json({ message: "Not found" });
    return;
  }
  const idx = screening.candidates.findIndex(
    (c) => String(c.applicantId) === body.applicantId
  );
  if (idx === -1) {
    res.status(404).json({ message: "Candidate not in screening" });
    return;
  }
  screening.candidates[idx].recruiterOverride = body.status;
  await screening.save();
  await logAudit({
    actionType: "RECRUITER_OVERRIDE",
    performedBy: req.userId!,
    entityId: String(screening._id),
    description: `Override ${body.applicantId} -> ${body.status}`,
    metadata: { applicantId: body.applicantId },
  });
  const populated = await ScreeningResult.findById(screening._id)
    .populate("jobId")
    .populate("candidates.applicantId");
  res.json(populated);
});

function csvEscape(s: string): string {
  if (s.includes(",") || s.includes('"') || s.includes("\n")) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

router.get("/:id/export/csv", async (req: AuthedRequest, res: Response) => {
  const doc = await ScreeningResult.findOne({
    _id: req.params.id,
    createdBy: req.userId,
  }).populate("candidates.applicantId");
  if (!doc) {
    res.status(404).json({ message: "Not found" });
    return;
  }
  await logAudit({
    actionType: "EXPORT_CSV",
    performedBy: req.userId!,
    entityId: String(doc._id),
    description: "Exported screening CSV",
  });
  const headers = [
    "rank",
    "matchScore",
    "fullName",
    "email",
    "recommendation",
    "confidence",
    "recruiterOverride",
    "strengths",
    "gaps",
    "riskFlags",
    "reasoning",
  ];
  const lines = [headers.join(",")];
  for (const c of doc.candidates) {
    const app = c.applicantId as unknown as { fullName?: string; email?: string } | null;
    const name = app?.fullName ?? "";
    const email = app?.email ?? "";
    lines.push(
      [
        c.rank,
        c.matchScore,
        csvEscape(name),
        csvEscape(email),
        c.recommendation,
        c.confidence,
        c.recruiterOverride ?? "pending",
        csvEscape((c.strengths || []).join("; ")),
        csvEscape((c.gaps || []).join("; ")),
        csvEscape((c.riskFlags || []).join("; ")),
        csvEscape(c.reasoning || ""),
      ].join(",")
    );
  }
  const csv = lines.join("\n");
  res.setHeader("Content-Type", "text/csv");
  res.setHeader("Content-Disposition", `attachment; filename="screening-${doc._id}.csv"`);
  res.send(csv);
});

export default router;
