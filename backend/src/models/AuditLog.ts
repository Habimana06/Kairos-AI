import mongoose, { Schema, Document, Types } from "mongoose";

export type AuditActionType =
  | "SCREENING_RUN"
  | "SCREENING_DELETE"
  | "APPLICANT_CREATE"
  | "JOB_CREATE"
  | "JOB_UPDATE"
  | "JOB_DELETE"
  | "EXPORT_CSV"
  | "SETTINGS_UPDATE"
  | "RECRUITER_OVERRIDE";

export interface IAuditLog extends Document {
  actionType: AuditActionType;
  performedBy: Types.ObjectId;
  entityId?: string;
  description: string;
  metadata?: Record<string, unknown>;
  createdAt: Date;
}

const AuditLogSchema = new Schema<IAuditLog>(
  {
    actionType: {
      type: String,
      enum: [
        "SCREENING_RUN",
        "SCREENING_DELETE",
        "APPLICANT_CREATE",
        "JOB_CREATE",
        "JOB_UPDATE",
        "JOB_DELETE",
        "EXPORT_CSV",
        "SETTINGS_UPDATE",
        "RECRUITER_OVERRIDE",
      ],
      required: true,
      index: true,
    },
    performedBy: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    entityId: { type: String, index: true },
    description: { type: String, required: true },
    metadata: { type: Schema.Types.Mixed },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

AuditLogSchema.index({ createdAt: -1 });
AuditLogSchema.index({ performedBy: 1, createdAt: -1 });

export const AuditLog = mongoose.model<IAuditLog>("AuditLog", AuditLogSchema);
