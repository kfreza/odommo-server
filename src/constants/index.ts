export const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"] as const;

export const USER_ROLES = ["donor", "volunteer", "admin"] as const;

export const USER_STATUSES = ["active", "blocked"] as const;

export const DONATION_STATUSES = ["pending", "inprogress", "done", "canceled"] as const;

// From least to most urgent: the public list sorts by this order
export const URGENCY_LEVELS = ["normal", "urgent", "critical"] as const;

export const VOLUNTEER_REQUEST_STATUSES = ["pending", "approved", "rejected"] as const;

export const VOLUNTEER_AVAILABILITY = ["weekdays", "weekends", "evenings", "anytime"] as const;

export const COLLECTIONS = {
  users: "user", // owned by BetterAuth on the client
  donationRequests: "donationRequests",
  fundings: "fundings",
  volunteerRequests: "volunteerRequests",
} as const;

export const DEFAULT_PAGE_SIZE = 10;
