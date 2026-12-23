import { Router } from "express";
import { verifyAdmin, verifyToken } from "../../middlewares/auth.middleware";
import { validate } from "../../middlewares/validate.middleware";
import { idParamsSchema } from "../../utils/common-schemas";
import { getMe, listUsers, updateMe, updateRole, updateStatus } from "./user.controller";
import {
  updateProfileSchema,
  updateUserRoleSchema,
  updateUserStatusSchema,
  userListQuerySchema,
} from "./user.validation";

export const userRoutes = Router();

userRoutes.get("/me", verifyToken, getMe);
userRoutes.patch("/me", verifyToken, validate({ body: updateProfileSchema }), updateMe);

// Admin only
userRoutes.get("/", verifyToken, verifyAdmin, validate({ query: userListQuerySchema }), listUsers);
userRoutes.patch(
  "/:id/status",
  verifyToken,
  verifyAdmin,
  validate({ params: idParamsSchema, body: updateUserStatusSchema }),
  updateStatus,
);
userRoutes.patch(
  "/:id/role",
  verifyToken,
  verifyAdmin,
  validate({ params: idParamsSchema, body: updateUserRoleSchema }),
  updateRole,
);
