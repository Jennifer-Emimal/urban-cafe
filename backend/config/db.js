import dns from "node:dns";
import mongoose from "mongoose";

if (process.env.DNS_SERVER) {
  dns.setServers(
    process.env.DNS_SERVER.split(",").map((server) => server.trim()),
  );
}

export async function connectDatabase() {
  if (!process.env.MONGO_URI) {
    throw new Error("MONGO_URI is missing from environment variables");
  }

  await mongoose.connect(process.env.MONGO_URI);
  console.log(`MongoDB connected: ${mongoose.connection.name}`);
}