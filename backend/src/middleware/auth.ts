import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { User, IUser } from "../models/User.js";
import { Types } from "mongoose";

export interface AuthPayload {
  userId: string;
}

export interface AuthedRequest extends Request {
  user?: IUser;
  userId?: Types.ObjectId;
}

export function authMiddleware(
  req: AuthedRequest,
  res: Response,
  next: NextFunction
): void {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) {
    res.status(401).json({ message: "Unauthorized" });
    return;
  }
  const token = header.slice(7);
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    res.status(500).json({ message: "Server misconfiguration" });
    return;
  }
  try {
    const decoded = jwt.verify(token, secret) as AuthPayload;
    req.userId = new Types.ObjectId(decoded.userId);
    next();
  } catch {
    res.status(401).json({ message: "Invalid token" });
  }
}

export async function loadUserMiddleware(
  req: AuthedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  if (!req.userId) {
    res.status(401).json({ message: "Unauthorized" });
    return;
  }
  const user = await User.findById(req.userId);
  if (!user) {
    res.status(401).json({ message: "User not found" });
    return;
  }
  req.user = user;
  next();
}
