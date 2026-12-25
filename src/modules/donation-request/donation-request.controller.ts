import type { RequestHandler } from "express";
import { getAuthUser } from "../../middlewares/auth.middleware";
import { getValidatedQuery } from "../../middlewares/validate.middleware";
import { sendResponse } from "../../utils/send-response";
import {
  createDonationRequest,
  deleteDonationRequest,
  donateToRequest,
  getAllDonationRequests,
  getDonationRequest,
  getMyDonationRequests,
  getMyDonations,
  getPendingRequests,
  updateDonationRequest,
  updateDonationStatus,
} from "./donation-request.service";
import type {
  DonationRequestInput,
  DonationRequestListQuery,
  PendingListQuery,
  UpdateStatusInput,
} from "./donation-request.validation";

type IdParams = { id: string };

// POST /api/donation-requests
export const createRequest: RequestHandler = async (req, res) => {
  const data = await createDonationRequest(getAuthUser(req), req.body as DonationRequestInput);
  sendResponse(res, { statusCode: 201, message: "Donation request created", data });
};

// GET /api/donation-requests/my
export const getMyRequests: RequestHandler = async (req, res) => {
  const query = getValidatedQuery<DonationRequestListQuery>(req);
  const { data, meta } = await getMyDonationRequests(getAuthUser(req).email, query);
  sendResponse(res, { message: "Your donation requests loaded", data, meta });
};

// GET /api/donation-requests/my-donations
export const getDonations: RequestHandler = async (req, res) => {
  const query = getValidatedQuery<DonationRequestListQuery>(req);
  const { data, meta } = await getMyDonations(getAuthUser(req).id, query);
  sendResponse(res, { message: "Your donations loaded", data, meta });
};

// GET /api/donation-requests
export const getAllRequests: RequestHandler = async (req, res) => {
  const { data, meta } = await getAllDonationRequests(getValidatedQuery<DonationRequestListQuery>(req));
  sendResponse(res, { message: "Donation requests loaded", data, meta });
};

// GET /api/donation-requests/:id
export const getRequest: RequestHandler<IdParams> = async (req, res) => {
  const data = await getDonationRequest(req.params.id);
  sendResponse(res, { message: "Donation request loaded", data });
};

// PATCH /api/donation-requests/:id
export const updateRequest: RequestHandler<IdParams> = async (req, res) => {
  const data = await updateDonationRequest(getAuthUser(req), req.params.id, req.body as DonationRequestInput);
  sendResponse(res, { message: "Donation request updated", data });
};

// DELETE /api/donation-requests/:id
export const deleteRequest: RequestHandler<IdParams> = async (req, res) => {
  await deleteDonationRequest(getAuthUser(req), req.params.id);
  sendResponse(res, { message: "Donation request deleted" });
};

// PATCH /api/donation-requests/:id/status
export const updateStatus: RequestHandler<IdParams> = async (req, res) => {
  const data = await updateDonationStatus(getAuthUser(req), req.params.id, req.body as UpdateStatusInput);
  sendResponse(res, { message: `Donation request marked as ${data.status}`, data });
};

// GET /api/donation-requests/pending
export const getPending: RequestHandler = async (req, res) => {
  const { data, meta } = await getPendingRequests(getValidatedQuery<PendingListQuery>(req));
  sendResponse(res, { message: "Pending donation requests loaded", data, meta });
};

// PATCH /api/donation-requests/:id/donate
export const donate: RequestHandler<IdParams> = async (req, res) => {
  const data = await donateToRequest(getAuthUser(req), req.params.id);
  sendResponse(res, { message: "Thank you! You are now the donor for this request", data });
};
