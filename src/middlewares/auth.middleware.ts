import type { Request, RequestHandler } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env";
import { usersCollection } from "../config/db";
import { AppError } from "../utils/app-error";
import type { AuthUser, TokenPayload } from "../types/auth";
import type { Role } from "../types/models";

// 401 when the token is missing or invalid.
// The user (with role and status) is read fresh from the database on every request,
// so a role change or a block takes effect immediately.
export const verifyToken: RequestHandler = async (req, _res, next) => {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) {
    throw new AppError(401, "Unauthorized: token missing");
  }

  let payload: TokenPayload;
  try {
    payload = jwt.verify(header.slice("Bearer ".length), env.jwtSecret, { algorithms: ["HS256"] }) as TokenPayload;
  } catch (error) {
    const isExpired = error instanceof jwt.TokenExpiredError;
    throw new AppError(401, isExpired ? "Unauthorized: token expired" : "Unauthorized: invalid token");
  }

  if (!payload?.email) {
    throw new AppError(401, "Unauthorized: invalid token");
  }

  const user = await (await usersCollection()).findOne({ email: payload.email });
  if (!user) {
    throw new AppError(401, "Unauthorized: user not found");
  }

  req.user = {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    image: user.image,
    role: user.role ?? "donor",
    status: user.status ?? "active",
  };
  next();
};

// For public routes that show more to logged-in users: no token is fine, a bad token is still a 401
export const optionalToken: RequestHandler = (req, res, next) => {
  if (!req.headers.authorization) return next();
  return verifyToken(req, res, next);
};

// 403 when the logged-in user's role is not in the list. Use after verifyToken.
export const requireRole =
  (...roles: Role[]): RequestHandler =>
  (req, _res, next) => {
    if (!req.user) {
      throw new AppError(401, "Unauthorized");
    }
    if (!roles.includes(req.user.role)) {
      throw new AppError(403, "Forbidden: you do not have access to this action");
    }
    next();
  };

export const verifyAdmin = requireRole("admin");

// Admins and volunteers (all donation requests, stats)
export const verifyStaff = requireRole("admin", "volunteer");

// 403 for blocked users, e.g. when creating a donation request. Use after verifyToken.
export const verifyActive: RequestHandler = (req, _res, next) => {
  if (!req.user) {
    throw new AppError(401, "Unauthorized");
  }
  if (req.user.status === "blocked") {
    throw new AppError(403, "Your account is blocked. Please contact an admin.");
  }
  next();
};

// The user set by verifyToken, for controllers behind it
export const getAuthUser = (req: Request): AuthUser => {
  if (!req.user) {
    throw new AppError(401, "Unauthorized");
  }
  return req.user;
};
