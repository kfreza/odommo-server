import { MongoServerError, ObjectId, type Filter } from "mongodb";
import { connectDb, usersCollection, volunteerRequestsCollection } from "../../config/db";
import type { AuthUser } from "../../types/auth";
import type { VolunteerRequest } from "../../types/models";
import { AppError } from "../../utils/app-error";
import { buildMeta, getPagination } from "../../utils/pagination";
import type { ApplyInput, ReviewInput, VolunteerListQuery } from "./volunteer-request.validation";

const toVolunteerRequest = ({ _id, ...request }: VolunteerRequest) => ({ id: _id.toString(), ...request });

export const applyToVolunteer = async (user: AuthUser, input: ApplyInput) => {
  if (user.role !== "donor") throw new AppError(400, "You already help run Odommo");

  const now = new Date();
  const request: VolunteerRequest = {
    _id: new ObjectId(),
    userId: user.id,
    name: user.name,
    email: user.email,
    ...input,
    status: "pending",
    createdAt: now,
    updatedAt: now,
  };
  try {
    await (await volunteerRequestsCollection()).insertOne(request);
  } catch (error) {
    // The unique index in config/db.ts allows one pending application per user, even for two clicks at once
    if (error instanceof MongoServerError && error.code === 11000) {
      throw new AppError(409, "You already have an application waiting for review");
    }
    throw error;
  }
  return toVolunteerRequest(request);
};

// The user's latest application, or null when they never applied
export const getMyApplication = async (userId: string) => {
  const collection = await volunteerRequestsCollection();
  const request = await collection.findOne({ userId }, { sort: { createdAt: -1, _id: -1 } });
  return request ? toVolunteerRequest(request) : null;
};

export const getApplications = async (query: VolunteerListQuery) => {
  const collection = await volunteerRequestsCollection();
  const { skip, limit } = getPagination(query);
  const filter: Filter<VolunteerRequest> = query.status ? { status: query.status } : {};

  const [requests, total] = await Promise.all([
    collection.find(filter).sort({ createdAt: -1, _id: -1 }).skip(skip).limit(limit).toArray(),
    collection.countDocuments(filter),
  ]);
  return { data: requests.map(toVolunteerRequest), meta: buildMeta(query, total) };
};

// Approving also makes the user a volunteer. Both changes are saved together or not at all.
export const reviewApplication = async (id: string, { status }: ReviewInput) => {
  const { client } = await connectDb();
  const requests = await volunteerRequestsCollection();
  const users = await usersCollection();

  return client.withSession((session) =>
    session.withTransaction(async () => {
      const now = new Date();
      const updated = await requests.findOneAndUpdate(
        { _id: new ObjectId(id), status: "pending" },
        { $set: { status, updatedAt: now } },
        { returnDocument: "after", session },
      );
      if (!updated) {
        const exists = await requests.findOne({ _id: new ObjectId(id) }, { session });
        throw exists
          ? new AppError(409, `This application is already ${exists.status}`)
          : new AppError(404, "Application not found");
      }

      if (status === "approved") {
        const user = await users.findOne({ _id: new ObjectId(updated.userId) }, { session });
        if (!user) throw new AppError(404, "This user no longer exists");
        if (user.status === "blocked") throw new AppError(409, "Unblock this user before approving the application");
        // Someone who became an admin in the meantime stays an admin
        await users.updateOne(
          { _id: user._id, role: "donor" },
          { $set: { role: "volunteer", updatedAt: now } },
          { session },
        );
      }
      return toVolunteerRequest(updated);
    }),
  );
};
