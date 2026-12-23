import type { RequestHandler } from "express";
import { getValidatedQuery } from "../../middlewares/validate.middleware";
import { sendResponse } from "../../utils/send-response";
import { searchDonors } from "./search.service";
import type { DonorSearchQuery } from "./search.validation";

// GET /api/search
export const findDonors: RequestHandler = async (req, res) => {
  const { data, meta } = await searchDonors(getValidatedQuery<DonorSearchQuery>(req), Boolean(req.user));
  sendResponse(res, { message: "Donors loaded", data, meta });
};
