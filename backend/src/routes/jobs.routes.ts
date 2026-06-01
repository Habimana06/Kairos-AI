import { Router, Response } from "express";
import { Job } from "../models/Job.js";
import { jobCreateSchema } from "../utils/validators.js";
import { authMiddleware, loadUserMiddleware, AuthedRequest } from "../middleware/auth.js";
import { logAudit } from "../services/auditService.js";

const router = Router();

router.use(authMiddleware, loadUserMiddleware);

router.post("/", async (req: AuthedRequest, res: Response) => {
  const body = jobCreateSchema.parse(req.body);
  const job = await Job.create({
    ...body,
    createdBy: req.userId!,
  });
  await logAudit({
    actionType: "JOB_CREATE",
    performedBy: req.userId!,
    entityId: String(job._id),
    description: `Created job "${job.title}"`,
  });
  res.status(201).json(job);
});

router.get("/", async (req: AuthedRequest, res: Response) => {
  const jobs = await Job.find({ createdBy: req.userId }).sort({ createdAt: -1 });
  res.json(jobs);
});

router.get("/:id", async (req: AuthedRequest, res: Response) => {
  const job = await Job.findOne({
    _id: req.params.id,
    createdBy: req.userId,
  });
  if (!job) {
    res.status(404).json({ message: "Job not found" });
    return;
  }
  res.json(job);
});

router.put("/:id", async (req: AuthedRequest, res: Response) => {
  const body = jobCreateSchema.partial().parse(req.body);
  const job = await Job.findOneAndUpdate(
    { _id: req.params.id, createdBy: req.userId },
    { $set: body },
    { new: true }
  );
  if (!job) {
    res.status(404).json({ message: "Job not found" });
    return;
  }
  await logAudit({
    actionType: "JOB_UPDATE",
    performedBy: req.userId!,
    entityId: String(job._id),
    description: `Updated job "${job.title}"`,
  });
  res.json(job);
});

router.delete("/:id", async (req: AuthedRequest, res: Response) => {
  const job = await Job.findOneAndDelete({
    _id: req.params.id,
    createdBy: req.userId,
  });
  if (!job) {
    res.status(404).json({ message: "Job not found" });
    return;
  }
  await logAudit({
    actionType: "JOB_DELETE",
    performedBy: req.userId!,
    entityId: String(job._id),
    description: `Deleted job "${job.title}"`,
  });
  res.json({ ok: true });
});

export default router;
