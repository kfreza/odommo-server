import { Router } from "express";
import { optionalToken } from "../../middlewares/auth.middleware";
import { validate } from "../../middlewares/validate.middleware";
import { findDonors } from "./search.controller";
import { donorSearchQuerySchema } from "./search.validation";

export const searchRoutes = Router();

// Public, but logged-in users also see how to contact each donor
searchRoutes.get("/", optionalToken, validate({ query: donorSearchQuerySchema }), findDonors);
