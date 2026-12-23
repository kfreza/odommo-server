import type { RequestHandler } from "express";
import { getAuthUser } from "../../middlewares/auth.middleware";
import { getValidatedQuery } from "../../middlewares/validate.middleware";
import type { PageQuery } from "../../utils/pagination";
import { sendResponse } from "../../utils/send-response";
import { confirmFunding, createCheckout, getFundings } from "./funding.service";
import type { CheckoutInput, ConfirmInput } from "./funding.validation";

// POST /api/fundings/checkout
export const startCheckout: RequestHandler = async (req, res) => {
  const { amount } = req.body as CheckoutInput;
  const data = await createCheckout(getAuthUser(req), amount, req.headers.origin);
  sendResponse(res, { statusCode: 201, message: "Payment page created", data });
};

// POST /api/fundings/confirm
export const confirm: RequestHandler = async (req, res) => {
  const { sessionId } = req.body as ConfirmInput;
  const data = await confirmFunding(getAuthUser(req), sessionId);
  sendResponse(res, { message: "Thank you for your support!", data });
};

// GET /api/fundings
export const listFundings: RequestHandler = async (req, res) => {
  const { data, meta } = await getFundings(getValidatedQuery<PageQuery>(req));
  sendResponse(res, { message: "Fundings loaded", data, meta });
};
