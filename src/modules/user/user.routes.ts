import { Router } from "express";
import { verifyToken } from "../../middlewares/auth.middleware";
import { validate } from "../../middlewares/validate.middleware";
import { getMe, updateMe } from "./user.controller";
import { updateProfileSchema } from "./user.validation";

export const userRoutes = Router();

userRoutes.get("/me", verifyToken, getMe);
userRoutes.patch("/me", verifyToken, validate({ body: updateProfileSchema }), updateMe);
