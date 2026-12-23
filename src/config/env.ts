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
  port: Number(process.env.PORT) || 5050,
  isVercel: Boolean(process.env.VERCEL),
  isProduction: process.env.NODE_ENV === "production",
  mongoUri: required("MONGODB_URI"),
  dbName: process.env.DB_NAME || "odommo",
  // Shared with the client, which signs the API token in /api/token
  jwtSecret: required("JWT_SECRET"),
  stripeSecretKey: required("STRIPE_SECRET_KEY"),
  // Optional: without a key only the chat assistant is off
  aiApiKey: process.env.AI_API_KEY || "",
  aiModel: process.env.AI_MODEL || "gemini-3.5-flash-lite",
  // Allowed browser origins, comma separated, no trailing slash
  clientUrls: toList(process.env.CLIENT_URL || "http://localhost:3000"),
} as const;
