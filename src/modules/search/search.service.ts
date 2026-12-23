import type { Filter } from "mongodb";
import { usersCollection } from "../../config/db";
import type { User } from "../../types/models";
import { buildMeta, getPagination } from "../../utils/pagination";
import type { DonorSearchQuery } from "./search.validation";

// Active donors with this blood group in the area, by name.
// The search is public, so emails are only included for logged-in users.
export const searchDonors = async (query: DonorSearchQuery, isLoggedIn: boolean) => {
  const collection = await usersCollection();
  const { skip, limit } = getPagination(query);
  const filter: Filter<User> = {
    role: "donor",
    status: "active",
    bloodGroup: query.bloodGroup,
    district: query.district,
    ...(query.upazila && { upazila: query.upazila }),
  };

  const [donors, total] = await Promise.all([
    // _id breaks ties between equal names, so a donor never shows on two pages
    collection.find(filter).sort({ name: 1, _id: 1 }).skip(skip).limit(limit).toArray(),
    collection.countDocuments(filter),
  ]);

  const data = donors.map((donor) => ({
    id: donor._id.toString(),
    name: donor.name,
    image: donor.image ?? null,
    bloodGroup: donor.bloodGroup,
    district: donor.district,
    upazila: donor.upazila,
    ...(isLoggedIn && { email: donor.email }),
  }));
  return { data, meta: buildMeta(query, total) };
};
