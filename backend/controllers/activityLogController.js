import mongoose from "mongoose";
import { once } from "node:events";
import ActivityLog from "../models/ActivityLog.js";
import { asyncHandler } from "../middleware/asyncHandler.js";

const MODULES = new Set(["auth", "menu", "categories", "media"]);
const STATUSES = new Set(["success", "failed"]);

function httpError(message, statusCode = 400) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

function buildFilter(query, { includeStatus = true } = {}) {
  const filter = {};
  if (query.module) {
    if (!MODULES.has(query.module)) throw httpError("Invalid activity module");
    filter.module = query.module;
  }
  if (includeStatus && query.status) {
    if (!STATUSES.has(query.status)) throw httpError("Invalid activity status");
    filter.status = query.status;
  }
  if (query.from || query.to) {
    const createdAt = {};
    if (query.from) {
      const from = new Date(query.from);
      if (Number.isNaN(from.getTime())) throw httpError("Invalid start date");
      createdAt.$gte = from;
    }
    if (query.to) {
      const to = new Date(query.to);
      if (Number.isNaN(to.getTime())) throw httpError("Invalid end date");
      to.setUTCHours(23, 59, 59, 999);
      createdAt.$lte = to;
    }
    filter.createdAt = createdAt;
  }
  if (query.search !== undefined) {
    if (typeof query.search !== "string") throw httpError("Search must be a string");
    const search = query.search.trim().slice(0, 120);
    if (search) {
      const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      filter.$or = [
        { adminEmail: { $regex: escaped, $options: "i" } },
        { adminName: { $regex: escaped, $options: "i" } },
        { action: { $regex: escaped, $options: "i" } },
        { description: { $regex: escaped, $options: "i" } },
      ];
    }
  }
  return filter;
}

function pagination(query) {
  const page = Number(query.page ?? 1);
  const limit = Number(query.limit ?? 25);
  if (!Number.isInteger(page) || page < 1) throw httpError("Page must be a positive integer");
  if (!Number.isInteger(limit) || limit < 1 || limit > 100) throw httpError("Limit must be between 1 and 100");
  return { page, limit, skip: (page - 1) * limit };
}

export const getActivityLogs = asyncHandler(async (req, res) => {
  const filter = buildFilter(req.query);
  const { page, limit, skip } = pagination(req.query);
  const [records, total] = await Promise.all([
    ActivityLog.find(filter).sort({ createdAt: -1, _id: -1 }).skip(skip).limit(limit).lean(),
    ActivityLog.countDocuments(filter),
  ]);
  // Counts reflect the same date, module, and search filters while ignoring the selected status.
  const summaryFilter = buildFilter({ ...req.query, status: undefined }, { includeStatus: false });
  const [allMatching, successCount, failedCount] = await Promise.all([
    ActivityLog.countDocuments(summaryFilter),
    ActivityLog.countDocuments({ ...summaryFilter, status: "success" }),
    ActivityLog.countDocuments({ ...summaryFilter, status: "failed" }),
  ]);
  res.json({
    success: true,
    activities: records,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    summary: { total: allMatching, success: successCount, failed: failedCount },
  });
});

export const getActivityLogById = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw httpError("Invalid activity ID");
  const activity = await ActivityLog.findById(req.params.id).lean();
  if (!activity) throw httpError("Activity not found", 404);
  res.json({ success: true, activity });
});

function csvCell(value) {
  let text = value == null ? "" : typeof value === "object" ? JSON.stringify(value) : String(value);
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
}

export const exportActivityLogs = asyncHandler(async (req, res) => {
  const filter = buildFilter(req.query);
  const columns = ["createdAt", "adminEmail", "action", "module", "description", "status", "entityType", "entityId", "previousValue", "newValue"];
  res.setHeader("Content-Type", "text/csv; charset=utf-8");
  res.setHeader("Content-Disposition", 'attachment; filename="urban-cafe-activity-log.csv"');
  res.write(`\uFEFF${columns.join(",")}\r\n`);
  const cursor = ActivityLog.find(filter).sort({ createdAt: -1, _id: -1 }).lean().cursor();
  try {
    for await (const record of cursor) {
      const row = columns.map((key) => csvCell(record[key])).join(",");
      if (!res.write(`${row}\r\n`)) await once(res, "drain");
    }
    res.end();
  } catch (error) {
    await cursor.close();
    res.destroy(error);
  }
});
