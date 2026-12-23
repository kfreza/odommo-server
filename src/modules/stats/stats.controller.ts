import type { RequestHandler } from "express";
import { sendResponse } from "../../utils/send-response";
import { getStats } from "./stats.service";

// GET /api/stats
export const getDashboardStats: RequestHandler = async (_req, res) => {
  const data = await getStats();
  sendResponse(res, { message: "Statistics loaded", data });
};
