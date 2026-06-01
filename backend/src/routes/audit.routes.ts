import { Router, Response } from "express";
import { AuditLog } from "../models/AuditLog.js";
import { authMiddleware, loadUserMiddleware, AuthedRequest } from "../middleware/auth.js";

const router = Router();

router.use(authMiddleware, loadUserMiddleware);

router.get("/", async (req: AuthedRequest, res: Response) => {
  const logs = await AuditLog.find({ performedBy: req.userId })
    .sort({ createdAt: -1 })
    .limit(200);
  res.json(logs);
});

export default router;
