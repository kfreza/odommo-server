import type { RequestHandler } from "express";
import { getAuthUser } from "../../middlewares/auth.middleware";
import { sendResponse } from "../../utils/send-response";
import { getProfile, updateProfile } from "./user.service";
import type { UpdateProfileInput } from "./user.validation";

// GET /api/users/me
export const getMe: RequestHandler = async (req, res) => {
  const data = await getProfile(getAuthUser(req).id);
  sendResponse(res, { message: "Profile loaded", data });
};

// PATCH /api/users/me
export const updateMe: RequestHandler = async (req, res) => {
  const data = await updateProfile(getAuthUser(req).id, req.body as UpdateProfileInput);
  sendResponse(res, { message: "Profile updated", data });
};
