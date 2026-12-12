import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import Admin from "../models/Admin.js";
import { asyncHandler } from "./asyncHandler.js";
import { logActivity } from "../services/activityLogger.js";

export const AUTH_COOKIE_NAME = "admin_token";

export const AUTH_COOKIE_OPTIONS = Object.freeze({
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
  path: "/",
});

function createAuthError(message, statusCode) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

export const requireAdmin = asyncHandler(async (req, res, next) => {
  const token = req.cookies?.[AUTH_COOKIE_NAME];
  if (!token) {
    throw createAuthError("Authentication required", 401);
  }

  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw createAuthError("Authentication unavailable", 500);
  }

  let decoded;
  try {
    decoded = jwt.verify(token, secret, { algorithms: ["HS256"] });
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      const expiredPayload = jwt.decode(token);
      await logActivity({
        admin: expiredPayload?.adminId ? { id: expiredPayload.adminId } : null,
        action: "auth.session_expired",
        module: "auth",
        description: "Administrator session expired",
        entityType: "admin",
        entityId: expiredPayload?.adminId || "",
      });
    }
    throw createAuthError("Authentication required", 401);
  }

  if (!decoded.adminId || !mongoose.isValidObjectId(decoded.adminId)) {
    throw createAuthError("Authentication required", 401);
  }

  let admin;
  try {
    admin = await Admin.findById(decoded.adminId).select("_id email isActive");
  } catch {
    throw createAuthError("Authentication unavailable", 500);
  }

  if (!admin) {
    throw createAuthError("Authentication required", 401);
  }

  if (!admin.isActive) {
    throw createAuthError("Admin account is inactive", 403);
  }

  req.admin = admin;
  next();
});

export const attachAdminIfAuthenticated = asyncHandler(async (req, _res, next) => {
  const token = req.cookies?.[AUTH_COOKIE_NAME];
  if (!token || !process.env.JWT_SECRET) return next();
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ["HS256"] });
    if (mongoose.isValidObjectId(decoded.adminId)) {
      req.admin = await Admin.findById(decoded.adminId).select("_id email isActive");
      if (!req.admin?.isActive) req.admin = null;
    }
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      const expiredPayload = jwt.decode(token);
      await logActivity({ admin: expiredPayload?.adminId ? { id: expiredPayload.adminId } : null, action: "auth.session_expired", module: "auth", description: "Administrator session expired during logout", entityType: "admin", entityId: expiredPayload?.adminId || "" });
    }
  }
  next();
});
