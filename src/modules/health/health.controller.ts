import type { RequestHandler } from "express";
import { sendResponse } from "../../utils/send-response";
import { checkDatabase } from "./health.service";

// GET /api/health → server + database status
export const getHealth: RequestHandler = async (_req, res) => {
  const data = await checkDatabase();
  sendResponse(res, { message: "Odommo server is healthy", data });
};
