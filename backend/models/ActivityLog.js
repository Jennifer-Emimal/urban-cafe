import mongoose from "mongoose";

const activityLogSchema = new mongoose.Schema(
  {
    adminId: { type: mongoose.Schema.Types.ObjectId, ref: "Admin", default: null, index: true },
    adminEmail: { type: String, default: "Unknown", trim: true, index: true },
    adminName: { type: String, default: "", trim: true },
    action: { type: String, required: true, trim: true, index: true },
    module: { type: String, required: true, enum: ["auth", "menu", "categories", "media"], index: true },
    description: { type: String, required: true, trim: true },
    status: { type: String, required: true, enum: ["success", "failed"], default: "success", index: true },
    entityType: { type: String, default: "", trim: true },
    entityId: { type: String, default: "", trim: true },
    previousValue: { type: mongoose.Schema.Types.Mixed, default: null },
    newValue: { type: mongoose.Schema.Types.Mixed, default: null },
    metadata: { type: mongoose.Schema.Types.Mixed, default: null },
  },
  { timestamps: true },
);

activityLogSchema.index({ module: 1, createdAt: -1 });
activityLogSchema.index({ status: 1, createdAt: -1 });

const ActivityLog = mongoose.model("ActivityLog", activityLogSchema);

export default ActivityLog;
