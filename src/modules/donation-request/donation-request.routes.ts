import { Router } from "express";
import { verifyActive, verifyToken } from "../../middlewares/auth.middleware";
import { validate } from "../../middlewares/validate.middleware";
import { createRequest, getMyRequests } from "./donation-request.controller";
import { createDonationRequestSchema, donationRequestListQuerySchema } from "./donation-request.validation";

export const donationRequestRoutes = Router();

donationRequestRoutes.post(
  "/",
  verifyToken,
  verifyActive,
  validate({ body: createDonationRequestSchema }),
  createRequest,
);
donationRequestRoutes.get("/my", verifyToken, validate({ query: donationRequestListQuerySchema }), getMyRequests);
