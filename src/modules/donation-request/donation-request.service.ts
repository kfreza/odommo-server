import { ObjectId, type Filter } from "mongodb";
import { donationRequestsCollection, usersCollection } from "../../config/db";
import { URGENCY_LEVELS } from "../../constants";
import type { AuthUser } from "../../types/auth";
import type { DonationRequest } from "../../types/models";
import { buildMeta, getPagination } from "../../utils/pagination";
import { AppError } from "../../utils/app-error";
import { getBdToday } from "../../utils/eligibility";
import {
  isPast,
  PAST_DATE_MESSAGE,
  type DonationRequestInput,
  type DonationRequestListQuery,
  type PendingListQuery,
  type UpdateStatusInput,
} from "./donation-request.validation";

// The shape sent to the client: `id` instead of `_id`
const toDonationRequest = ({ _id, urgency = "normal", ...request }: DonationRequest) => ({
  id: _id.toString(),
  ...request,
  urgency,
});

// The requester always comes from the token, never from the request body
export const createDonationRequest = async (requester: AuthUser, input: DonationRequestInput) => {
  const now = new Date();
  const request: DonationRequest = {
    _id: new ObjectId(),
    requesterId: requester.id,
    requesterName: requester.name,
    requesterEmail: requester.email,
    ...input,
    status: "pending",
    donor: null,
    createdAt: now,
    updatedAt: now,
  };
  await (await donationRequestsCollection()).insertOne(request);
  return toDonationRequest(request);
};

// One page of requests, newest first
const findPage = async (filter: Filter<DonationRequest>, query: DonationRequestListQuery) => {
  const collection = await donationRequestsCollection();
  const { skip, limit } = getPagination(query);

  const [requests, total] = await Promise.all([
    // _id breaks ties, so a request never shows on two pages
    collection.find(filter).sort({ createdAt: -1, _id: -1 }).skip(skip).limit(limit).toArray(),
    collection.countDocuments(filter),
  ]);
  return { data: requests.map(toDonationRequest), meta: buildMeta(query, total) };
};

export const getMyDonationRequests = (requesterEmail: string, query: DonationRequestListQuery) =>
  findPage({ requesterEmail, ...(query.status && { status: query.status }) }, query);

// Requests this user offered to donate to. Never pending: a request gets its donor when it becomes inprogress.
export const getMyDonations = (donorId: string, query: DonationRequestListQuery) =>
  findPage({ "donor.id": donorId, ...(query.status && { status: query.status }) }, query);

// Every user's requests, for admins and volunteers
export const getAllDonationRequests = (query: DonationRequestListQuery) =>
  findPage(query.status ? { status: query.status } : {}, query);

// Anyone can open this list without logging in, so it leaves out the names, emails and address
// that the details page shows to logged-in users
const toPublicRequest = (request: ReturnType<typeof toDonationRequest>) => ({
  id: request.id,
  recipientName: request.recipientName,
  recipientDistrict: request.recipientDistrict,
  recipientUpazila: request.recipientUpazila,
  bloodGroup: request.bloodGroup,
  donationDate: request.donationDate,
  donationTime: request.donationTime,
  urgency: request.urgency,
});

// Critical first, then urgent, then normal; newest first within each level
export const getPendingRequests = async (query: PendingListQuery) => {
  const collection = await donationRequestsCollection();
  const { skip, limit } = getPagination(query);
  const filter: Filter<DonationRequest> = { status: "pending" };

  const [requests, total] = await Promise.all([
    collection
      .aggregate<DonationRequest>([
        { $match: filter },
        { $addFields: { urgencyRank: { $indexOfArray: [URGENCY_LEVELS, { $ifNull: ["$urgency", "normal"] }] } } },
        { $sort: { urgencyRank: -1, createdAt: -1, _id: -1 } },
        { $skip: skip },
        { $limit: limit },
      ])
      .toArray(),
    collection.countDocuments(filter),
  ]);
  return { data: requests.map((request) => toPublicRequest(toDonationRequest(request))), meta: buildMeta(query, total) };
};

const findRequest = async (id: string) => {
  const request = await (await donationRequestsCollection()).findOne({ _id: new ObjectId(id) });
  if (!request) throw new AppError(404, "Donation request not found");
  return request;
};

// Owners manage their own requests, admins manage all of them
const canManage = (user: AuthUser, request: DonationRequest) =>
  user.role === "admin" || request.requesterId === user.id;

const FORBIDDEN_MESSAGE = "Forbidden: this is not your donation request";

export const getDonationRequest = async (id: string) => toDonationRequest(await findRequest(id));

export const updateDonationRequest = async (user: AuthUser, id: string, input: DonationRequestInput) => {
  const request = await findRequest(id);
  if (!canManage(user, request)) throw new AppError(403, FORBIDDEN_MESSAGE);

  const isDateChanged =
    input.donationDate !== request.donationDate || input.donationTime !== request.donationTime;
  if (isDateChanged && isPast(input.donationDate, input.donationTime)) {
    throw new AppError(400, PAST_DATE_MESSAGE);
  }

  // The status is part of the filter, so a request that was closed a moment ago is not changed
  const updated = await (
    await donationRequestsCollection()
  ).findOneAndUpdate(
    { _id: request._id, status: { $in: ["pending", "inprogress"] } },
    { $set: { ...input, updatedAt: new Date() } },
    { returnDocument: "after" },
  );
  if (!updated) throw new AppError(409, "A done or canceled request cannot be edited");
  return toDonationRequest(updated);
};

export const deleteDonationRequest = async (user: AuthUser, id: string) => {
  const request = await findRequest(id);
  if (!canManage(user, request)) throw new AppError(403, FORBIDDEN_MESSAGE);
  await (await donationRequestsCollection()).deleteOne({ _id: request._id });
};

// Remembers when the donor gave blood, so the site can show when they can donate again.
// A request can be marked as done before its planned date; then today counts.
const saveLastDonation = async ({ donor, donationDate }: DonationRequest) => {
  if (!donor || !ObjectId.isValid(donor.id)) return;
  const today = getBdToday();
  const donatedOn = donationDate < today ? donationDate : today;
  await (
    await usersCollection()
  ).updateOne(
    // Never replaces a newer date
    { _id: new ObjectId(donor.id), $or: [{ lastDonationDate: null }, { lastDonationDate: { $lt: donatedOn } }] },
    { $set: { lastDonationDate: donatedOn, updatedAt: new Date() } },
  );
};

// Only inprogress → done or canceled. Volunteers may do this for any request.
export const updateDonationStatus = async (user: AuthUser, id: string, { status }: UpdateStatusInput) => {
  const request = await findRequest(id);
  if (user.role !== "volunteer" && !canManage(user, request)) throw new AppError(403, FORBIDDEN_MESSAGE);

  const updated = await (
    await donationRequestsCollection()
  ).findOneAndUpdate(
    { _id: request._id, status: "inprogress" },
    { $set: { status, updatedAt: new Date() } },
    { returnDocument: "after" },
  );
  if (!updated) throw new AppError(409, "Only a request in progress can be marked as done or canceled");
  if (status === "done") await saveLastDonation(updated);
  return toDonationRequest(updated);
};

// pending → inprogress, with the logged-in user as the donor
export const donateToRequest = async (user: AuthUser, id: string) => {
  const request = await findRequest(id);
  if (request.requesterId === user.id) throw new AppError(400, "You cannot donate to your own request");

  // The status is part of the filter, so when two people confirm at once only the first becomes the donor
  const updated = await (
    await donationRequestsCollection()
  ).findOneAndUpdate(
    { _id: request._id, status: "pending" },
    {
      $set: {
        status: "inprogress",
        donor: { id: user.id, name: user.name, email: user.email },
        updatedAt: new Date(),
      },
    },
    { returnDocument: "after" },
  );
  if (!updated) throw new AppError(409, "This request already has a donor or is closed");
  return toDonationRequest(updated);
};
