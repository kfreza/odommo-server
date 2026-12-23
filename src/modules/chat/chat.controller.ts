import type { RequestHandler } from "express";
import { sendResponse } from "../../utils/send-response";
import { askAssistant } from "./chat.service";
import type { ChatInput } from "./chat.validation";

// POST /api/chat
export const chat: RequestHandler = async (req, res) => {
  const data = await askAssistant(req.body as ChatInput);
  sendResponse(res, { message: "Answer ready", data });
};
