import mongoose, { Schema, Document, Types } from "mongoose";

export type RecommendationLabel =
  | "STRONG_HIRE"
  | "HIRE"
  | "MAYBE"
  | "PASS"
  | "UNKNOWN";

export type RecruiterOverrideStatus = "pending" | "approved" | "rejected";

export interface CategoryScores {
  skills: number;
  experience: number;
  education: number;
  extras: number;
  soft_skills: number;
}

export interface ICandidateScore {
  applicantId: Types.ObjectId;
  rank: number;
  matchScore: number;
  categoryScores: CategoryScores;
  strengths: string[];
  gaps: string[];
  riskFlags: string[];
  reasoning: string;
  recommendation: RecommendationLabel;
  confidence: number;
  recruiterOverride?: RecruiterOverrideStatus;
}

export interface IScreeningResult extends Document {
  jobId: Types.ObjectId;
  createdBy: Types.ObjectId;
  shortlistedCount: number;
  jobSummary: string;
  scoringWeightsSnapshot: CategoryScores & Record<string, number>;
  candidates: ICandidateScore[];
  geminiRawError?: string;
  usedFallback: boolean;
  createdAt: Date;
}

const CategoryScoresSchema = new Schema<CategoryScores>(
  {
    skills: { type: Number, default: 0 },
    experience: { type: Number, default: 0 },
    education: { type: Number, default: 0 },
    extras: { type: Number, default: 0 },
    soft_skills: { type: Number, default: 0 },
  },
  { _id: false }
);

const CandidateScoreSchema = new Schema<ICandidateScore>(
  {
    applicantId: { type: Schema.Types.ObjectId, ref: "Applicant", required: true },
    rank: { type: Number, required: true },
    matchScore: { type: Number, required: true },
    categoryScores: { type: CategoryScoresSchema, required: true },
    strengths: [{ type: String }],
    gaps: [{ type: String }],
    riskFlags: [{ type: String }],
    reasoning: { type: String, required: true },
    recommendation: {
      type: String,
      enum: ["STRONG_HIRE", "HIRE", "MAYBE", "PASS", "UNKNOWN"],
      default: "UNKNOWN",
    },
    confidence: { type: Number, default: 0.5 },
    recruiterOverride: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },
  },
  { _id: false }
);

const ScreeningResultSchema = new Schema<IScreeningResult>(
  {
    jobId: { type: Schema.Types.ObjectId, ref: "Job", required: true, index: true },
    createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    shortlistedCount: { type: Number, required: true },
    jobSummary: { type: String, default: "" },
    scoringWeightsSnapshot: { type: Schema.Types.Mixed, required: true },
    candidates: { type: [CandidateScoreSchema], default: [] },
    geminiRawError: { type: String },
    usedFallback: { type: Boolean, default: false },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

ScreeningResultSchema.index({ jobId: 1, createdAt: -1 });
ScreeningResultSchema.index({ createdBy: 1, createdAt: -1 });

export const ScreeningResult = mongoose.model<IScreeningResult>("ScreeningResult", ScreeningResultSchema);
