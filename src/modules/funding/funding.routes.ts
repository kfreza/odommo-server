import { Router } from "express";
import { verifyToken } from "../../middlewares/auth.middleware";
import { validate } from "../../middlewares/validate.middleware";
import { paginationQuerySchema } from "../../utils/common-schemas";
import { confirm, listFundings, startCheckout } from "./funding.controller";
import { checkoutSchema, confirmSchema } from "./funding.validation";

export const fundingRoutes = Router();

fundingRoutes.get("/", verifyToken, validate({ query: paginationQuerySchema }), listFundings);
fundingRoutes.post("/checkout", verifyToken, validate({ body: checkoutSchema }), startCheckout);
fundingRoutes.post("/confirm", verifyToken, validate({ body: confirmSchema }), confirm);
