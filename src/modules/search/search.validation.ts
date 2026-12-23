import { z } from "zod";
import { BLOOD_GROUPS } from "../../constants";
import { paginationQuerySchema } from "../../utils/common-schemas";

// ?bloodGroup=O%2B&district=Feni&upazila=Sonagazi ("+" must be sent as %2B, otherwise it arrives as a space)
export const donorSearchQuerySchema = paginationQuerySchema.extend({
  bloodGroup: z.enum(BLOOD_GROUPS, "Please choose a blood group"),
  district: z.string("Please choose a district").trim().min(1, "Please choose a district").max(60, "Invalid district"),
  // Left out or empty: anywhere in the district
  upazila: z.string().trim().max(60, "Invalid upazila").optional(),
  // ?eligible=true: only donors who can donate now
  eligible: z.enum(["true", "false"], "Invalid filter").optional(),
});

export type DonorSearchQuery = z.infer<typeof donorSearchQuerySchema>;
