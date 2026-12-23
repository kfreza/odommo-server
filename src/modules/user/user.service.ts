import { ObjectId, type Filter, type WithId } from "mongodb";
import { usersCollection } from "../../config/db";
import type { User } from "../../types/models";
import { AppError } from "../../utils/app-error";
import { getNextDonationDate } from "../../utils/eligibility";
import { buildMeta, getPagination } from "../../utils/pagination";
import type {
  UpdateProfileInput,
  UpdateUserRoleInput,
  UpdateUserStatusInput,
  UserListQuery,
} from "./user.validation";

// The shape sent to the client
const toProfile = (user: WithId<User>) => ({
  id: user._id.toString(),
  name: user.name,
  email: user.email,
  image: user.image ?? null,
  role: user.role,
  status: user.status,
  bloodGroup: user.bloodGroup,
  district: user.district,
  upazila: user.upazila,
  lastDonationDate: user.lastDonationDate ?? null,
  nextDonationDate: getNextDonationDate(user.lastDonationDate), // null: can donate now
  createdAt: user.createdAt,
});

export const getProfile = async (userId: string) => {
  const user = await (await usersCollection()).findOne({ _id: new ObjectId(userId) });
  if (!user) throw new AppError(404, "User not found");
  return toProfile(user);
};

export const updateProfile = async (userId: string, changes: UpdateProfileInput) => {
  const user = await (
    await usersCollection()
  ).findOneAndUpdate(
    { _id: new ObjectId(userId) },
    { $set: { ...changes, updatedAt: new Date() } },
    { returnDocument: "after" },
  );
  if (!user) throw new AppError(404, "User not found");
  return toProfile(user);
};

/* ---------- admin ---------- */

// One page of users, newest first
export const getUsers = async (query: UserListQuery) => {
  const collection = await usersCollection();
  const { skip, limit } = getPagination(query);
  const filter: Filter<User> = query.status ? { status: query.status } : {};

  const [users, total] = await Promise.all([
    // _id breaks ties, so a user never shows on two pages
    collection.find(filter).sort({ createdAt: -1, _id: -1 }).skip(skip).limit(limit).toArray(),
    collection.countDocuments(filter),
  ]);
  return { data: users.map(toProfile), meta: buildMeta(query, total) };
};

// Changes the status or role of another user.
// Admins cannot change themselves: the last admin could lock everyone out of the admin pages.
export const updateUserAccess = async (
  adminId: string,
  userId: string,
  change: UpdateUserStatusInput | UpdateUserRoleInput,
) => {
  if (adminId === userId) throw new AppError(400, "You cannot change your own role or status");

  const user = await (
    await usersCollection()
  ).findOneAndUpdate(
    { _id: new ObjectId(userId) },
    { $set: { ...change, updatedAt: new Date() } },
    { returnDocument: "after" },
  );
  if (!user) throw new AppError(404, "User not found");
  return toProfile(user);
};
