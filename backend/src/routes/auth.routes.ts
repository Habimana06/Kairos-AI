import { Router, Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { User } from "../models/User.js";
import { registerSchema, loginSchema } from "../utils/validators.js";
import { authMiddleware, loadUserMiddleware, AuthedRequest } from "../middleware/auth.js";

const router = Router();

router.post("/register", async (req, res: Response) => {
  const body = registerSchema.parse(req.body);
  const existing = await User.findOne({ email: body.email });
  if (existing) {
    res.status(409).json({ message: "Email already registered" });
    return;
  }
  const passwordHash = await bcrypt.hash(body.password, 10);
  const user = await User.create({
    name: body.name,
    email: body.email,
    passwordHash,
    organization: body.organization ?? "",
    role: "recruiter",
    scoringWeights: {
      skills: 40,
      experience: 30,
      education: 15,
      extras: 10,
      soft_skills: 5,
    },
    preferences: { defaultShortlistSize: 10, notifyEmail: false },
  });
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    res.status(500).json({ message: "Server misconfiguration" });
    return;
  }
  const token = jwt.sign({ userId: String(user._id) }, secret, { expiresIn: "7d" });
  res.status(201).json({
    token,
    user: {
      id: String(user._id),
      name: user.name,
      email: user.email,
      role: user.role,
      organization: user.organization,
      scoringWeights: user.scoringWeights,
      preferences: user.preferences,
    },
  });
});

router.post("/login", async (req, res: Response) => {
  const body = loginSchema.parse(req.body);
  const user = await User.findOne({ email: body.email });
  if (!user) {
    res.status(401).json({ message: "Invalid credentials" });
    return;
  }
  const ok = await bcrypt.compare(body.password, user.passwordHash);
  if (!ok) {
    res.status(401).json({ message: "Invalid credentials" });
    return;
  }
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    res.status(500).json({ message: "Server misconfiguration" });
    return;
  }
  const token = jwt.sign({ userId: String(user._id) }, secret, { expiresIn: "7d" });
  res.json({
    token,
    user: {
      id: String(user._id),
      name: user.name,
      email: user.email,
      role: user.role,
      organization: user.organization,
      scoringWeights: user.scoringWeights,
      preferences: user.preferences,
    },
  });
});

router.get("/me", authMiddleware, loadUserMiddleware, (req: AuthedRequest, res: Response) => {
  const u = req.user!;
  res.json({
    id: String(u._id),
    name: u.name,
    email: u.email,
    role: u.role,
    organization: u.organization,
    scoringWeights: u.scoringWeights,
    preferences: u.preferences,
  });
});

export default router;
