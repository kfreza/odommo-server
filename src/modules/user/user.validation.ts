import { z } from "zod";
import { BLOOD_GROUPS } from "../../constants";

// Fields a user may change on their own profile.
// email, role and status are left out on purpose: zod drops unknown keys, so sending them changes nothing.
export const updateProfileSchema = z
  .object({
    name: z.string().trim().min(2, "Name is too short").max(60, "Name is too long"),
    image: z.url("Image must be a valid URL").refine((url) => url.startsWith("https://"), "Image URL must use https"),
    bloodGroup: z.enum(BLOOD_GROUPS, "Invalid blood group"),
    district: z.string().trim().min(1, "District is required").max(60, "District is too long"),
    upazila: z.string().trim().min(1, "Upazila is required").max(60, "Upazila is too long"),
  })
  .partial()
  .refine((values) => Object.keys(values).length > 0, "Nothing to update")
  // An upazila belongs to one district, so changing only one of them could leave a mismatched pair
  .refine((values) => (values.district === undefined) === (values.upazila === undefined), {
    path: ["upazila"],
    message: "Send district and upazila together",
  });

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
