import "dotenv/config";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { connectDatabase } from "../config/db.js";
import Admin from "../models/Admin.js";
import { logActivity } from "../services/activityLogger.js";

async function createAdmin() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;

  if (!email || !password) {
    throw new Error("ADMIN_EMAIL and ADMIN_PASSWORD are required");
  }

  let connected = false;

  try {
    await connectDatabase();
    connected = true;

    const existingAdmin = await Admin.findOne({ email });
    if (existingAdmin) {
      console.log("An admin account already exists.");
      return;
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const admin = await Admin.create({
      email,
      password: hashedPassword,
      isActive: true,
    });
    await logActivity({ admin, action: "auth.admin_created", module: "auth", description: `Created admin account ${email}`, entityType: "admin", entityId: admin._id, newValue: { email: admin.email, isActive: admin.isActive } });

    console.log("Admin account created successfully.");
  } finally {
    if (connected) {
      await mongoose.disconnect();
    }
  }
}

createAdmin().catch(() => {
  console.error("Failed to create admin account.");
  process.exitCode = 1;
});
