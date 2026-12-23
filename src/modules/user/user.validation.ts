import { z } from "zod";
import { BLOOD_GROUPS, USER_ROLES, USER_STATUSES } from "../../constants";
import { paginationQuerySchema } from "../../utils/common-schemas";
import { getBdToday } from "../../utils/eligibility";

// Fields a user may change on their own profile.
// email, role and status are left out on purpose: zod drops unknown keys, so sending them changes nothing.
export const updateProfileSchema = z
  .object({
    name: z.string().trim().min(2, "Name is too short").max(60, "Name is too long"),
    image: z.url("Image must be a valid URL").refine((url) => url.startsWith("https://"), "Image URL must use https"),
    bloodGroup: z.enum(BLOOD_GROUPS, "Invalid blood group"),
    district: z.string().trim().min(1, "District is required").max(60, "District is too long"),
    upazila: z.string().trim().min(1, "Upazila is required").max(60, "Upazila is too long"),
    // null clears it (never donated)
    lastDonationDate: z.iso
      .date("Last donation date must look like 2026-12-31")
      .refine((date) => date <= getBdToday(), "Last donation date cannot be in the future")
      .nullable(),
  })
  .partial()
  .refine((values) => Object.keys(values).length > 0, "Nothing to update")
  // An upazila belongs to one district, so changing only one of them could leave a mismatched pair
  .refine((values) => (values.district === undefined) === (values.upazila === undefined), {
    path: ["upazila"],
    message: "Send district and upazila together",
  });

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;

/* ---------- admin ---------- */

// ?status=blocked&page=1&limit=10
export const userListQuerySchema = paginationQuerySchema.extend({
  status: z.enum(USER_STATUSES, "Invalid status").optional(),
});

export type UserListQuery = z.infer<typeof userListQuerySchema>;

export const updateUserStatusSchema = z.object({
  status: z.enum(USER_STATUSES, "Status must be active or blocked"),
});

export type UpdateUserStatusInput = z.infer<typeof updateUserStatusSchema>;

export const updateUserRoleSchema = z.object({
  role: z.enum(USER_ROLES, "Role must be donor, volunteer or admin"),
});

export type UpdateUserRoleInput = z.infer<typeof updateUserRoleSchema>;
