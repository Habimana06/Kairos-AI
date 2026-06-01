import mongoose, { Schema, Document, Types } from "mongoose";

export interface IJob extends Document {
  title: string;
  description: string;
  requirements: string;
  skillsRequired: string[];
  educationLevel: string;
  experienceYears: number;
  location: string;
  jobType: string;
  createdBy: Types.ObjectId;
  createdAt: Date;
}

const JobSchema = new Schema<IJob>(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    requirements: { type: String, required: true },
    skillsRequired: [{ type: String }],
    educationLevel: { type: String, default: "unknown" },
    experienceYears: { type: Number, default: 0 },
    location: { type: String, default: "" },
    jobType: { type: String, default: "full-time" },
    createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
  },
  { timestamps: { createdAt: true, updatedAt: true } }
);

JobSchema.index({ createdBy: 1, createdAt: -1 });

export const Job = mongoose.model<IJob>("Job", JobSchema);
