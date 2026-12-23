import { ObjectId, type Filter } from "mongodb";
import { donationRequestsCollection } from "../../config/db";
import type { AuthUser } from "../../types/auth";
import type { DonationRequest } from "../../types/models";
import { buildMeta, getPagination } from "../../utils/pagination";
import type { CreateDonationRequestInput, DonationRequestListQuery } from "./donation-request.validation";

// The shape sent to the client: `id` instead of `_id`
const toDonationRequest = ({ _id, ...request }: DonationRequest) => ({ id: _id.toString(), ...request });

// The requester always comes from the token, never from the request body
export const createDonationRequest = async (requester: AuthUser, input: CreateDonationRequestInput) => {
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
