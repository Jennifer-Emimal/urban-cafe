import ActivityLog from "../models/ActivityLog.js";

const SECRET_KEY_PATTERN = /password|token|secret|credential|authorization|cookie/i;

function removeSecrets(value, depth = 0) {
  if (depth > 5 || value == null) return value ?? null;
  if (Array.isArray(value)) return value.slice(0, 100).map((entry) => removeSecrets(entry, depth + 1));
  if (typeof value !== "object") {
    if (typeof value === "string") return value.slice(0, 2000);
    return value;
  }

  return Object.fromEntries(
    Object.entries(value)
      .filter(([key]) => !SECRET_KEY_PATTERN.test(key))
      .slice(0, 100)
      .map(([key, entry]) => [key, removeSecrets(entry, depth + 1)]),
  );
}

export async function logActivity({
  admin,
  adminEmail,
  action,
  module,
  description,
  status = "success",
  entityType = "",
  entityId = "",
  previousValue = null,
  newValue = null,
  metadata = null,
}) {
  try {
    const safeAdminId = admin?._id || admin?.id || null;
    await ActivityLog.create({
      adminId: safeAdminId,
      adminEmail: admin?.email || adminEmail || "Unknown",
      adminName: admin?.name || "",
      action,
      module,
      description,
      status,
      entityType,
      entityId: entityId ? String(entityId) : "",
      previousValue: removeSecrets(previousValue),
      newValue: removeSecrets(newValue),
      metadata: removeSecrets(metadata),
    });
  } catch (error) {
    // Audit persistence must not interrupt the operation being recorded.
    console.error("Activity log write failed", error.message);
  }
}
