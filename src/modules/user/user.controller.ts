import type { RequestHandler } from "express";
import { getAuthUser } from "../../middlewares/auth.middleware";
import { getValidatedQuery } from "../../middlewares/validate.middleware";
import { sendResponse } from "../../utils/send-response";
import { getProfile, getUsers, updateProfile, updateUserAccess } from "./user.service";
import type {
  UpdateProfileInput,
  UpdateUserRoleInput,
  UpdateUserStatusInput,
  UserListQuery,
} from "./user.validation";

type IdParams = { id: string };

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

// GET /api/users
export const listUsers: RequestHandler = async (req, res) => {
  const { data, meta } = await getUsers(getValidatedQuery<UserListQuery>(req));
  sendResponse(res, { message: "Users loaded", data, meta });
};

// PATCH /api/users/:id/status
export const updateStatus: RequestHandler<IdParams> = async (req, res) => {
  const { status } = req.body as UpdateUserStatusInput;
  const data = await updateUserAccess(getAuthUser(req).id, req.params.id, { status });
  sendResponse(res, { message: status === "blocked" ? "User blocked" : "User unblocked", data });
};

// PATCH /api/users/:id/role
export const updateRole: RequestHandler<IdParams> = async (req, res) => {
  const { role } = req.body as UpdateUserRoleInput;
  const data = await updateUserAccess(getAuthUser(req).id, req.params.id, { role });
  sendResponse(res, { message: `User is now ${role === "admin" ? "an" : "a"} ${role}`, data });
};
