import { Router } from "express";
import { chatRoutes } from "./modules/chat/chat.routes";
import { donationRequestRoutes } from "./modules/donation-request/donation-request.routes";
import { fundingRoutes } from "./modules/funding/funding.routes";
import { healthRoutes } from "./modules/health/health.routes";
import { searchRoutes } from "./modules/search/search.routes";
import { statsRoutes } from "./modules/stats/stats.routes";
import { userRoutes } from "./modules/user/user.routes";
import { volunteerRequestRoutes } from "./modules/volunteer-request/volunteer-request.routes";

// Every module router is mounted here, under /api
export const routes = Router();

const moduleRoutes: { path: string; router: Router }[] = [
  { path: "/health", router: healthRoutes },
  { path: "/users", router: userRoutes },
  { path: "/donation-requests", router: donationRequestRoutes },
  { path: "/fundings", router: fundingRoutes },
  { path: "/stats", router: statsRoutes },
  { path: "/search", router: searchRoutes },
  { path: "/chat", router: chatRoutes },
  { path: "/volunteer-requests", router: volunteerRequestRoutes },
];

moduleRoutes.forEach(({ path, router }) => routes.use(path, router));
