import type { AuthUser } from "./auth";

// Extra fields our middlewares add to the Express request
declare global {
  namespace Express {
    interface Request {
      // Set by validate({ query }) because req.query is read-only in Express 5
      validatedQuery?: unknown;
      // Set by verifyToken
      user?: AuthUser;
    }
  }
}

export {};
