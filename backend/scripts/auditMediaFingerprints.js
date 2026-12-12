import "dotenv/config";
import { createHash } from "node:crypto";
import { connectDatabase } from "../config/db.js";
import Media from "../models/Media.js";

const apply = process.argv.includes("--apply");

async function run() {
  await connectDatabase();
  const records = await Media.find({}).select("_id title imageUrl fingerprint").lean();
  const byFingerprint = new Map();
  let unreadable = 0;

  for (const record of records) {
    if (record.fingerprint) {
      const group = byFingerprint.get(record.fingerprint) || [];
      group.push(record);
      byFingerprint.set(record.fingerprint, group);
      continue;
    }

    try {
      const response = await fetch(record.imageUrl);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const fingerprint = createHash("sha256")
        .update(Buffer.from(await response.arrayBuffer()))
        .digest("hex");
      const group = byFingerprint.get(fingerprint) || [];
      group.push(record);
      byFingerprint.set(fingerprint, group);
    } catch (error) {
      unreadable += 1;
      console.error(`Could not fingerprint ${record._id}: ${error.message}`);
    }
  }

  let duplicateGroups = 0;
  let fingerprinted = 0;
  for (const [fingerprint, group] of byFingerprint) {
    if (group.length > 1) {
      duplicateGroups += 1;
      console.warn(`Duplicate content ${fingerprint}: ${group.map((item) => `${item._id} (${item.title})`).join(", ")}`);
    }

    // Keep exactly one record fingerprinted per content group. Existing records
    // are reported, never removed or changed beyond this index metadata.
    const target = group.find((item) => item.fingerprint) || group[0];
    if (apply && !target.fingerprint) {
      await Media.updateOne({ _id: target._id, fingerprint: { $exists: false } }, { $set: { fingerprint } });
      fingerprinted += 1;
    }
  }

  console.log(JSON.stringify({ total: records.length, duplicateGroups, unreadable, fingerprinted, mode: apply ? "apply" : "audit" }, null, 2));
  process.exitCode = unreadable > 0 ? 1 : 0;
}

run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
}).finally(async () => {
  const mongoose = await import("mongoose");
  await mongoose.default.disconnect();
});
