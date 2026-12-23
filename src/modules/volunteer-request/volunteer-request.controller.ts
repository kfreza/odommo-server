import type { RequestHandler } from "express";
import { getAuthUser } from "../../middlewares/auth.middleware";
import { getValidatedQuery } from "../../middlewares/validate.middleware";
import { sendResponse } from "../../utils/send-response";
import { applyToVolunteer, getApplications, getMyApplication, reviewApplication } from "./volunteer-request.service";
import type { ApplyInput, ReviewInput, VolunteerListQuery } from "./volunteer-request.validation";

// POST /api/volunteer-requests
export const apply: RequestHandler = async (req, res) => {
  const data = await applyToVolunteer(getAuthUser(req), req.body as ApplyInput);
  sendResponse(res, { statusCode: 201, message: "Your application has been sent", data });
};

// GET /api/volunteer-requests/my
export const getMine: RequestHandler = async (req, res) => {
  const data = await getMyApplication(getAuthUser(req).id);
  sendResponse(res, { message: "Your application loaded", data });
};

// GET /api/volunteer-requests
export const listApplications: RequestHandler = async (req, res) => {
  const { data, meta } = await getApplications(getValidatedQuery<VolunteerListQuery>(req));
  sendResponse(res, { message: "Applications loaded", data, meta });
};

// PATCH /api/volunteer-requests/:id
export const review: RequestHandler<{ id: string }> = async (req, res) => {
  const data = await reviewApplication(req.params.id, req.body as ReviewInput);
  sendResponse(res, { message: `Application ${data.status}`, data });
};
