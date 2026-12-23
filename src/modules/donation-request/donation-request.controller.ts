import type { RequestHandler } from "express";
import { getAuthUser } from "../../middlewares/auth.middleware";
import { getValidatedQuery } from "../../middlewares/validate.middleware";
import { sendResponse } from "../../utils/send-response";
import { createDonationRequest, getMyDonationRequests } from "./donation-request.service";
import type { CreateDonationRequestInput, DonationRequestListQuery } from "./donation-request.validation";

// POST /api/donation-requests
export const createRequest: RequestHandler = async (req, res) => {
  const data = await createDonationRequest(getAuthUser(req), req.body as CreateDonationRequestInput);
  sendResponse(res, { statusCode: 201, message: "Donation request created", data });
};

// GET /api/donation-requests/my
export const getMyRequests: RequestHandler = async (req, res) => {
  const query = getValidatedQuery<DonationRequestListQuery>(req);
  const { data, meta } = await getMyDonationRequests(getAuthUser(req).email, query);
  sendResponse(res, { message: "Your donation requests loaded", data, meta });
};
