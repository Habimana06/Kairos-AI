import { Router, Response } from "express";
import { settingsUpdateSchema } from "../utils/validators.js";
import { authMiddleware, loadUserMiddleware, AuthedRequest } from "../middleware/auth.js";
import { logAudit } from "../services/auditService.js";

const router = Router();

router.use(authMiddleware, loadUserMiddleware);

router.put("/", async (req: AuthedRequest, res: Response) => {
  const body = settingsUpdateSchema.parse(req.body);
  const user = req.user!;
  if (body.organization !== undefined) user.organization = body.organization;
  if (body.scoringWeights) {
    user.scoringWeights = { ...user.scoringWeights, ...body.scoringWeights };
  }
  if (body.preferences) {
    user.preferences = { ...user.preferences, ...body.preferences };
  }
  await user.save();
  await logAudit({
    actionType: "SETTINGS_UPDATE",
    performedBy: req.userId!,
    description: "Updated recruiter settings",
  });
  res.json({
    id: String(user._id),
    name: user.name,
    email: user.email,
    role: user.role,
    organization: user.organization,
    scoringWeights: user.scoringWeights,
    preferences: user.preferences,
  });
});

export default router;
