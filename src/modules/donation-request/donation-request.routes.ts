import { Router } from "express";
import { verifyActive, verifyStaff, verifyToken } from "../../middlewares/auth.middleware";
import { validate } from "../../middlewares/validate.middleware";
import { idParamsSchema, paginationQuerySchema } from "../../utils/common-schemas";
import {
  createRequest,
  deleteRequest,
  donate,
  getAllRequests,
  getDonations,
  getMyRequests,
  getPending,
  getRequest,
  updateRequest,
  updateStatus,
} from "./donation-request.controller";
import {
  createDonationRequestSchema,
  donationRequestListQuerySchema,
  updateDonationRequestSchema,
  updateStatusSchema,
} from "./donation-request.validation";

export const donationRequestRoutes = Router();

donationRequestRoutes.post(
  "/",
  verifyToken,
  verifyActive,
  validate({ body: createDonationRequestSchema }),
  createRequest,
);
donationRequestRoutes.get(
  "/",
  verifyToken,
  verifyStaff,
  validate({ query: donationRequestListQuerySchema }),
  getAllRequests,
);
donationRequestRoutes.get("/my", verifyToken, validate({ query: donationRequestListQuerySchema }), getMyRequests);
donationRequestRoutes.get(
  "/my-donations",
  verifyToken,
  validate({ query: donationRequestListQuerySchema }),
  getDonations,
);

// Public: no login needed
donationRequestRoutes.get("/pending", validate({ query: paginationQuerySchema }), getPending);

// Keep /:id routes last, so "/my", "/my-donations" and "/pending" are not read as ids
donationRequestRoutes
  .route("/:id")
  .all(verifyToken, validate({ params: idParamsSchema }))
  .get(getRequest)
  .patch(validate({ body: updateDonationRequestSchema }), updateRequest)
  .delete(deleteRequest);
donationRequestRoutes.patch(
  "/:id/status",
  verifyToken,
  validate({ params: idParamsSchema, body: updateStatusSchema }),
  updateStatus,
);
donationRequestRoutes.patch("/:id/donate", verifyToken, validate({ params: idParamsSchema }), donate);
