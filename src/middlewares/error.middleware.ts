import type { ErrorRequestHandler, RequestHandler } from "express";
import { ZodError } from "zod";
import { AppError } from "../utils/app-error";

type FieldError = { field: string; message: string };

// Unknown route → 404 JSON
export const notFoundHandler: RequestHandler = (req, _res, next) => {
  next(new AppError(404, `Route not found: ${req.method} ${req.originalUrl}`));
};

// Global error handler (Express 5 forwards async errors here)
export const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  let statusCode = 500;
  let message = "Something went wrong. Please try again later.";
  let errors: FieldError[] | undefined;

  if (error instanceof AppError) {
    statusCode = error.statusCode;
    message = error.message;
  } else if (error instanceof ZodError) {
    // Thrown by validate(): list every invalid field
    statusCode = 400;
    message = "Validation failed";
    errors = error.issues.map((issue) => ({ field: issue.path.join("."), message: issue.message }));
  } else if (error?.type === "entity.parse.failed") {
    statusCode = 400;
    message = "Invalid JSON in request body";
  } else if (error?.name === "BSONError") {
    // Malformed ObjectId in a URL param
    statusCode = 400;
    message = "Invalid id";
  } else if (error?.code === 11000) {
    // Mongo duplicate key
    statusCode = 409;
    message = "Duplicate record";
  }

  if (statusCode >= 500) {
    console.error(error);
  }

  res.status(statusCode).json({ success: false, message, errors });
};
