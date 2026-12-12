import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import Admin from "../models/Admin.js";
import { asyncHandler } from "../middleware/asyncHandler.js";
import {
  AUTH_COOKIE_NAME,
  AUTH_COOKIE_OPTIONS,
} from "../middleware/auth.js";
import { logActivity } from "../services/activityLogger.js";

async function logFailedLogin(email, description) {
  await logActivity({ adminEmail: typeof email === "string" ? email.trim().toLowerCase() : "Unknown", action: "auth.login_failed", module: "auth", description, status: "failed", entityType: "admin" });
}

function createAuthError(message, statusCode) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

function getJwtConfig() {
  const secret = process.env.JWT_SECRET;
  const expiresIn = process.env.JWT_EXPIRES_IN;

  if (!secret || !expiresIn) {
    throw createAuthError("Authentication unavailable", 500);
  }

  return { secret, expiresIn };
}

export const loginAdmin = asyncHandler(async (req, res) => {
  const emailValue = req.body?.email;
  const password = req.body?.password;

  if (
    typeof emailValue !== "string"
    || typeof password !== "string"
    || !emailValue.trim()
    || !password
  ) {
    await logFailedLogin(emailValue, "Admin login failed because email or password was missing");
    throw createAuthError("Email and password are required", 400);
  }

  const email = emailValue.trim().toLowerCase();
  let admin;
  try {
    admin = await Admin.findOne({ email });
  } catch {
    throw createAuthError("Authentication unavailable", 500);
  }

  if (!admin) {
    await logFailedLogin(email, "Admin login failed: account was not found");
    throw createAuthError("Invalid email or password", 401);
  }

  let passwordMatches;
  try {
    passwordMatches = await bcrypt.compare(password, admin.password);
  } catch {
    throw createAuthError("Authentication unavailable", 500);
  }

  if (!passwordMatches) {
    await logActivity({ admin, action: "auth.login_failed", module: "auth", description: "Admin login failed: password did not match", status: "failed", entityType: "admin", entityId: admin._id });
    throw createAuthError("Invalid email or password", 401);
  }

  if (!admin.isActive) {
    await logActivity({ admin, action: "auth.login_failed", module: "auth", description: "Admin login failed: account is inactive", status: "failed", entityType: "admin", entityId: admin._id });
    throw createAuthError("Admin account is inactive", 403);
  }

  const { secret, expiresIn } = getJwtConfig();
  let token;
  try {
    token = jwt.sign(
      { adminId: admin._id.toString() },
      secret,
      { expiresIn, algorithm: "HS256" },
    );
  } catch {
    throw createAuthError("Authentication unavailable", 500);
  }

  res.cookie(AUTH_COOKIE_NAME, token, AUTH_COOKIE_OPTIONS);
  await logActivity({ admin, action: "auth.login", module: "auth", description: "Admin signed in", entityType: "admin", entityId: admin._id });
  res.json({
    success: true,
    admin: {
      id: admin._id.toString(),
      email: admin.email,
    },
  });
});

export const logoutAdmin = asyncHandler(async (req, res) => {
  res.clearCookie(AUTH_COOKIE_NAME, AUTH_COOKIE_OPTIONS);
  await logActivity({ admin: req.admin, action: "auth.logout", module: "auth", description: "Admin signed out", entityType: "admin", entityId: req.admin?._id || "" });
  res.json({
    success: true,
    message: "Logged out successfully",
  });
});

export const getCurrentAdmin = asyncHandler(async (req, res) => {
  res.json({
    success: true,
    admin: {
      id: req.admin._id.toString(),
      email: req.admin.email,
    },
  });
});
