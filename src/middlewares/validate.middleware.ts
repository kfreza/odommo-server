import type { Request, RequestHandler } from "express";
import type { z } from "zod";

type RequestSchemas = {
  body?: z.ZodType;
  query?: z.ZodType;
  params?: z.ZodType;
};

// Validates and cleans the request before the controller runs.
// A ZodError goes to the error middleware, which answers 400 with the field errors.
//
// Express 5 makes `req.query` read-only, so the parsed query is stored on `req.validatedQuery`.
export const validate =
  ({ body, query, params }: RequestSchemas): RequestHandler =>
  (req, _res, next) => {
    if (params) req.params = params.parse(req.params) as Request["params"];
    if (query) req.validatedQuery = query.parse(req.query);
    if (body) req.body = body.parse(req.body ?? {});
    next();
  };

// Typed access to the query parsed by validate({ query })
export const getValidatedQuery = <T>(req: Request): T => req.validatedQuery as T;
