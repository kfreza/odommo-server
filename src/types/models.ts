import type { ObjectId } from "mongodb";
import type {
  BLOOD_GROUPS,
  DONATION_STATUSES,
  URGENCY_LEVELS,
  USER_ROLES,
  USER_STATUSES,
  VOLUNTEER_AVAILABILITY,
  VOLUNTEER_REQUEST_STATUSES,
} from "../constants";

export type BloodGroup = (typeof BLOOD_GROUPS)[number];
export type Role = (typeof USER_ROLES)[number];
export type UserStatus = (typeof USER_STATUSES)[number];
export type DonationStatus = (typeof DONATION_STATUSES)[number];
export type UrgencyLevel = (typeof URGENCY_LEVELS)[number];
export type VolunteerRequestStatus = (typeof VOLUNTEER_REQUEST_STATUSES)[number];
export type VolunteerAvailability = (typeof VOLUNTEER_AVAILABILITY)[number];

// `user` collection, written by BetterAuth on the client
export interface User {
  _id: ObjectId;
  name: string;
  email: string;
  image?: string;
  emailVerified: boolean;
  role: Role;
  status: UserStatus;
  bloodGroup: BloodGroup;
  district: string;
  upazila: string;
  lastDonationDate?: string | null; // YYYY-MM-DD
  createdAt: Date;
  updatedAt: Date;
}

export interface DonationRequest {
  _id: ObjectId;
  requesterId: string;
  requesterName: string;
  requesterEmail: string;
  recipientName: string;
  recipientDistrict: string;
  recipientUpazila: string;
  hospitalName: string;
  fullAddress: string;
  bloodGroup: BloodGroup;
  donationDate: string; // YYYY-MM-DD
  donationTime: string; // HH:mm
  requestMessage: string;
  urgency?: UrgencyLevel; // missing on requests made before this field existed: treated as "normal"
  status: DonationStatus;
  donor: { id: string; name: string; email: string } | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface Funding {
  _id: ObjectId;
  userId: string;
  userName: string;
  userEmail: string;
  amount: number;
  transactionId: string;
  createdAt: Date;
}

export interface VolunteerRequest {
  _id: ObjectId;
  userId: string;
  name: string;
  email: string;
  reason: string;
  availability: VolunteerAvailability;
  status: VolunteerRequestStatus;
  createdAt: Date;
  updatedAt: Date;
}
