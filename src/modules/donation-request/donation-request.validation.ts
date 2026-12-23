import { z } from "zod";
import { BLOOD_GROUPS, DONATION_STATUSES } from "../../constants";
import { paginationQuerySchema } from "../../utils/common-schemas";

const requiredText = (label: string, min: number, max: number) =>
  z
    .string(`${label} is required`)
    .trim()
    .min(min, min === 1 ? `${label} is required` : `${label} is too short`)
    .max(max, `${label} is too long`);

// Donation dates and times are always Bangladesh time (UTC+6, no daylight saving).
// A malformed date or time gives NaN, which is not "past": its own field error is enough.
const isPast = (date: string, time: string) => new Date(`${date}T${time}:00+06:00`).getTime() <= Date.now();

// Requester, status and donor are left out on purpose: the server sets them, and zod drops unknown keys
export const createDonationRequestSchema = z
  .object({
    recipientName: requiredText("Recipient name", 2, 60),
    recipientDistrict: requiredText("District", 1, 60),
    recipientUpazila: requiredText("Upazila", 1, 60),
    hospitalName: requiredText("Hospital name", 2, 120),
    fullAddress: requiredText("Full address", 5, 200),
    bloodGroup: z.enum(BLOOD_GROUPS, "Invalid blood group"),
    donationDate: z.iso.date("Donation date must look like 2026-12-31"),
    donationTime: z.iso.time({ precision: -1, error: "Donation time must look like 16:30" }), // -1 = no seconds
    requestMessage: requiredText("Request message", 10, 1000),
  })
  .refine(({ donationDate, donationTime }) => !isPast(donationDate, donationTime), {
    path: ["donationDate"],
    message: "Donation date and time must be in the future",
  });

export type CreateDonationRequestInput = z.infer<typeof createDonationRequestSchema>;

// ?status=pending&page=1&limit=10
export const donationRequestListQuerySchema = paginationQuerySchema.extend({
  status: z.enum(DONATION_STATUSES, "Invalid status").optional(),
});

export type DonationRequestListQuery = z.infer<typeof donationRequestListQuerySchema>;
