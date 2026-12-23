import { Router } from "express";
import { chatLimiter } from "../../middlewares/rate-limit.middleware";
import { validate } from "../../middlewares/validate.middleware";
import { chat } from "./chat.controller";
import { chatSchema } from "./chat.validation";

export const chatRoutes = Router();

// Public. Invalid questions are refused before they count towards the limit.
chatRoutes.post("/", validate({ body: chatSchema }), chatLimiter, chat);
