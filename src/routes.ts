import { Router } from "express";
import { donationRequestRoutes } from "./modules/donation-request/donation-request.routes";
import { healthRoutes } from "./modules/health/health.routes";
import { userRoutes } from "./modules/user/user.routes";

// Every module router is mounted here, under /api
export const routes = Router();

const moduleRoutes: { path: string; router: Router }[] = [
  { path: "/health", router: healthRoutes },
  { path: "/users", router: userRoutes },
  { path: "/donation-requests", router: donationRequestRoutes },
];

moduleRoutes.forEach(({ path, router }) => routes.use(path, router));
