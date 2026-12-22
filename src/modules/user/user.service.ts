import { ObjectId, type WithId } from "mongodb";
import { usersCollection } from "../../config/db";
import type { User } from "../../types/models";
import { AppError } from "../../utils/app-error";
import type { UpdateProfileInput } from "./user.validation";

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
