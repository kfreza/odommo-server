import { ObjectId } from "mongodb";
import { z } from "zod";
import { DEFAULT_PAGE_SIZE } from "../constants";

export const MAX_PAGE_SIZE = 50;

// A 24-character MongoDB id, e.g. "665f1c2e9b1e8a3d4c5b6a79"
export const objectIdSchema = z
  .string()
  .trim()
  .refine((value) => value.length === 24 && ObjectId.isValid(value), "Invalid id");

// For routes like /api/donation-requests/:id
export const idParamsSchema = z.object({ id: objectIdSchema });

// ?page=2&limit=10 (query values arrive as strings, so they are coerced to numbers)
export const paginationQuerySchema = z.object({
  page: z.coerce
    .number({ error: "Page must be a number" })
    .int("Page must be a whole number")
    .min(1, "Page must be 1 or more")
    .default(1),
  limit: z.coerce
    .number({ error: "Limit must be a number" })
    .int("Limit must be a whole number")
    .min(1, "Limit must be 1 or more")
    .max(MAX_PAGE_SIZE, `Limit can be at most ${MAX_PAGE_SIZE}`)
    .default(DEFAULT_PAGE_SIZE),
});
