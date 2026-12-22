import { Router } from "express";
import { healthRoutes } from "./modules/health/health.routes";
import { userRoutes } from "./modules/user/user.routes";

// Every module router is mounted here, under /api
export const routes = Router();

const moduleRoutes: { path: string; router: Router }[] = [
  { path: "/health", router: healthRoutes },
  { path: "/users", router: userRoutes },
];

moduleRoutes.forEach(({ path, router }) => routes.use(path, router));
