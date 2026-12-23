import { Router } from "express";
import { verifyActive, verifyAdmin, verifyToken } from "../../middlewares/auth.middleware";
import { validate } from "../../middlewares/validate.middleware";
import { idParamsSchema } from "../../utils/common-schemas";
import { apply, getMine, listApplications, review } from "./volunteer-request.controller";
import { applySchema, reviewSchema, volunteerListQuerySchema } from "./volunteer-request.validation";

export const volunteerRequestRoutes = Router();

volunteerRequestRoutes.post("/", verifyToken, verifyActive, validate({ body: applySchema }), apply);
volunteerRequestRoutes.get("/my", verifyToken, getMine);

// Admin only
volunteerRequestRoutes.get(
  "/",
  verifyToken,
  verifyAdmin,
  validate({ query: volunteerListQuerySchema }),
  listApplications,
);
volunteerRequestRoutes.patch(
  "/:id",
  verifyToken,
  verifyAdmin,
  validate({ params: idParamsSchema, body: reviewSchema }),
  review,
);
