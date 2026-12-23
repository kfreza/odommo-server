import { Router } from "express";
import { verifyActive, verifyStaff, verifyToken } from "../../middlewares/auth.middleware";
import { validate } from "../../middlewares/validate.middleware";
import { idParamsSchema } from "../../utils/common-schemas";
import {
  createRequest,
  deleteRequest,
  getAllRequests,
  getMyRequests,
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

// Keep /:id routes last, so "/my" is not read as an id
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
