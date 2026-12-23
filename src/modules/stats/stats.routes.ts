import { Router } from "express";
import { verifyStaff, verifyToken } from "../../middlewares/auth.middleware";
import { getDashboardStats } from "./stats.controller";

export const statsRoutes = Router();

statsRoutes.get("/", verifyToken, verifyStaff, getDashboardStats);
