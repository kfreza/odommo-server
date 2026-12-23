// Blood banks usually ask men to wait about 3 months and women about 4. We do not ask for gender,
// so everyone gets the longer, safer gap. The blood bank always decides in the end.
export const DAYS_BETWEEN_DONATIONS = 120;

const DAY_MS = 24 * 60 * 60 * 1000;
const BD_OFFSET_MS = 6 * 60 * 60 * 1000;

// Today in Bangladesh, as "2026-12-31". Dates in this format can be compared as text.
export const getBdToday = () => new Date(Date.now() + BD_OFFSET_MS).toISOString().slice(0, 10);

const addDays = (date: string, days: number) =>
  new Date(Date.parse(`${date}T00:00:00Z`) + days * DAY_MS).toISOString().slice(0, 10);

// The first day this person can donate again, or null when they can donate now
export const getNextDonationDate = (lastDonationDate: string | null | undefined) => {
  if (!lastDonationDate) return null;
  const next = addDays(lastDonationDate, DAYS_BETWEEN_DONATIONS);
  return next > getBdToday() ? next : null;
};

// Whoever last donated on or before this day can donate today
export const getEligibilityCutoff = () => addDays(getBdToday(), -DAYS_BETWEEN_DONATIONS);
