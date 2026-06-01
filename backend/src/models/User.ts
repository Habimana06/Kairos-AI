import mongoose, { Schema, Document, Types } from "mongoose";

export type UserRole = "recruiter" | "admin";

export interface ScoringWeights {
  skills: number;
  experience: number;
  education: number;
  extras: number;
  soft_skills: number;
}

export interface IUser extends Document {
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  organization: string;
  scoringWeights: ScoringWeights;
  preferences: {
    defaultShortlistSize: 10 | 20;
    notifyEmail: boolean;
  };
  createdAt: Date;
}

const ScoringWeightsSchema = new Schema<ScoringWeights>(
  {
    skills: { type: Number, default: 40 },
    experience: { type: Number, default: 30 },
    education: { type: Number, default: 15 },
    extras: { type: Number, default: 10 },
    soft_skills: { type: Number, default: 5 },
  },
  { _id: false }
);

const UserSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ["recruiter", "admin"], default: "recruiter" },
    organization: { type: String, default: "" },
    scoringWeights: { type: ScoringWeightsSchema, default: () => ({}) },
    preferences: {
      defaultShortlistSize: { type: Number, enum: [10, 20], default: 10 },
      notifyEmail: { type: Boolean, default: false },
    },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export const User = mongoose.model<IUser>("User", UserSchema);
