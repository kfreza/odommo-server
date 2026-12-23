import { donationRequestsCollection, fundingsCollection, usersCollection } from "../../config/db";
import { DONATION_STATUSES } from "../../constants";
import type { DonationStatus } from "../../types/models";
import { BD_TIMEZONE, getPeriodStarts, toBdMidnight, type PeriodUnit } from "./stats.periods";

const getTotals = async () => {
  const [users, requests, fundings] = await Promise.all([
    usersCollection(),
    donationRequestsCollection(),
    fundingsCollection(),
  ]);
  const [donors, totalRequests, [funding]] = await Promise.all([
    users.countDocuments({ role: "donor" }),
    requests.countDocuments(),
    fundings.aggregate<{ total: number }>([{ $group: { _id: null, total: { $sum: "$amount" } } }]).toArray(),
  ]);
  return { donors, requests: totalRequests, funding: funding?.total ?? 0 };
};

const getRequestsByStatus = async () => {
  const groups = await (await donationRequestsCollection())
    .aggregate<{ _id: DonationStatus; count: number }>([{ $group: { _id: "$status", count: { $sum: 1 } } }])
    .toArray();
  // Statuses with no requests are sent as 0
  return DONATION_STATUSES.map((status) => ({
    status,
    count: groups.find((group) => group._id === status)?.count ?? 0,
  }));
};

// New requests per day, week or month, with 0 for periods without any
const getRequestsPer = async (unit: PeriodUnit) => {
  const starts = getPeriodStarts(unit);
  const groups = await (await donationRequestsCollection())
    .aggregate<{ _id: string; count: number }>([
      { $match: { createdAt: { $gte: toBdMidnight(starts[0]) } } },
      {
        $group: {
          _id: {
            $dateToString: {
              date: { $dateTrunc: { date: "$createdAt", unit, timezone: BD_TIMEZONE, startOfWeek: "sunday" } },
              format: "%Y-%m-%d",
              timezone: BD_TIMEZONE,
            },
          },
          count: { $sum: 1 },
        },
      },
    ])
    .toArray();

  const counts = new Map(groups.map((group) => [group._id, group.count]));
  return starts.map((start) => ({ start, count: counts.get(start) ?? 0 }));
};

export const getStats = async () => {
  const [totals, requestsByStatus, daily, weekly, monthly] = await Promise.all([
    getTotals(),
    getRequestsByStatus(),
    getRequestsPer("day"),
    getRequestsPer("week"),
    getRequestsPer("month"),
  ]);
  return { totals, requestsByStatus, requestsOverTime: { daily, weekly, monthly } };
};
