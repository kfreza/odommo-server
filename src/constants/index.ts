export const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"] as const;

export const USER_ROLES = ["donor", "volunteer", "admin"] as const;

export const USER_STATUSES = ["active", "blocked"] as const;

export const DONATION_STATUSES = ["pending", "inprogress", "done", "canceled"] as const;

export const COLLECTIONS = {
  users: "user", // owned by BetterAuth on the client
  donationRequests: "donationRequests",
  fundings: "fundings",
} as const;

export const DEFAULT_PAGE_SIZE = 10;
