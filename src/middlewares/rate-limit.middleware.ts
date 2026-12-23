import { rateLimit } from "express-rate-limit";
import { AppError } from "../utils/app-error";

// The chat is public and every question uses up the free AI quota, so each visitor gets a fair share.
// Counted in memory: on Vercel each running instance counts for itself, which is enough to stop simple abuse.
export const chatLimiter = rateLimit({
  windowMs: 5 * 60 * 1000,
  limit: 15,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  handler: (_req, _res, next) => {
    next(new AppError(429, "You have asked a lot of questions. Please wait a few minutes and try again."));
  },
});
