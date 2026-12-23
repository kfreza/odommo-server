// Days, weeks and months are counted in Bangladesh time (UTC+6, no daylight saving)
export const BD_TIMEZONE = "+06:00";
const BD_OFFSET_MS = 6 * 60 * 60 * 1000;

export type PeriodUnit = "day" | "week" | "month";

// How many periods each chart shows, the current one included
const PERIOD_COUNTS: Record<PeriodUnit, number> = { day: 7, week: 8, month: 12 };

// The first day of each period, oldest first: ["2026-12-17", …, "2026-12-23"]. Weeks start on Sunday.
export const getPeriodStarts = (unit: PeriodUnit, now = new Date()): string[] => {
  // Shifted by the offset, so the UTC getters below return the Bangladesh date
  const bdNow = new Date(now.getTime() + BD_OFFSET_MS);
  const year = bdNow.getUTCFullYear();
  const month = bdNow.getUTCMonth();
  const day = bdNow.getUTCDate();

  return Array.from({ length: PERIOD_COUNTS[unit] }, (_, index) => {
    const periodsAgo = PERIOD_COUNTS[unit] - 1 - index;
    // Date.UTC accepts zero and negative values and rolls over to the previous month or year
    const start = {
      day: Date.UTC(year, month, day - periodsAgo),
      week: Date.UTC(year, month, day - bdNow.getUTCDay() - periodsAgo * 7),
      month: Date.UTC(year, month - periodsAgo, 1),
    }[unit];
    return new Date(start).toISOString().slice(0, 10);
  });
};

// Midnight in Bangladesh at the start of that day
export const toBdMidnight = (date: string) => new Date(`${date}T00:00:00${BD_TIMEZONE}`);
