import "dotenv/config";
import { normalizeUrl } from "../utils/url";

// Read once at startup. A missing required variable fails fast with a clear message.
const required = (key: string): string => {
  const value = process.env[key];
  if (!value) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value;
};

const toList = (value = "") =>
  value
    .split(",")
    .map(normalizeUrl)
    .filter(Boolean);

export const env = {
  port: Number(process.env.PORT) || 5000,
  isVercel: Boolean(process.env.VERCEL),
  isProduction: process.env.NODE_ENV === "production",
  mongoUri: required("MONGODB_URI"),
  dbName: process.env.DB_NAME || "odommo",
  // Allowed browser origins, comma separated, no trailing slash
  clientUrls: toList(process.env.CLIENT_URL || "http://localhost:3000"),
} as const;
