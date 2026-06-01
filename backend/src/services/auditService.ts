import { AuditLog, AuditActionType } from "../models/AuditLog.js";
import { Types } from "mongoose";

export async function logAudit(params: {
  actionType: AuditActionType;
  performedBy: Types.ObjectId;
  entityId?: string;
  description: string;
  metadata?: Record<string, unknown>;
}): Promise<void> {
  await AuditLog.create({
    actionType: params.actionType,
    performedBy: params.performedBy,
    entityId: params.entityId,
    description: params.description,
    metadata: params.metadata,
  });
}
