import type { CorsOptions } from "cors";
import { env } from "./env";
import { AppError } from "../utils/app-error";

const normalizeOrigin = (origin: string) => origin.trim().replace(/\/+$/, "");

export const corsOptions: CorsOptions = {
  origin: (origin, callback) => {
    // No origin = non-browser request (Postman, server-to-server)
    if (!origin) return callback(null, true);

    if (env.clientUrls.includes(normalizeOrigin(origin))) {
      return callback(null, true);
    }
    return callback(new AppError(403, `Origin ${origin} is not allowed by CORS`));
  },
  credentials: true,
  methods: ["GET", "POST", "PATCH", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
};
