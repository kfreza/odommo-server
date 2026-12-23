import { z } from "zod";
import { VOLUNTEER_AVAILABILITY, VOLUNTEER_REQUEST_STATUSES } from "../../constants";
import { paginationQuerySchema } from "../../utils/common-schemas";

// Name and email come from the login, and the status is set by the server
export const applySchema = z.object({
  reason: z
    .string("Please tell us why you want to volunteer")
    .trim()
    .min(20, "Please write at least 20 characters")
    .max(500, "Keep it under 500 characters"),
  availability: z.enum(VOLUNTEER_AVAILABILITY, "Please choose when you are available"),
});

export type ApplyInput = z.infer<typeof applySchema>;

export const reviewSchema = z.object({
  status: z.enum(["approved", "rejected"], "Status must be approved or rejected"),
});

export type ReviewInput = z.infer<typeof reviewSchema>;

// ?status=pending&page=1&limit=10
export const volunteerListQuerySchema = paginationQuerySchema.extend({
  status: z.enum(VOLUNTEER_REQUEST_STATUSES, "Invalid status").optional(),
});

export type VolunteerListQuery = z.infer<typeof volunteerListQuerySchema>;
