// Vercel compiles only the files it reaches from here, so the req.user types must be named
/// <reference path="./types/express.d.ts" />
import express from "express";
import cors from "cors";
import { corsOptions } from "./config/cors";
import { env } from "./config/env";
import { errorHandler, notFoundHandler } from "./middlewares/error.middleware";
import { routes } from "./routes";

export const app = express();

// Behind Vercel's proxy the visitor's address is in a header; the rate limit needs the real one
if (env.isVercel) app.set("trust proxy", 1);

app.use(cors(corsOptions));
app.use(express.json());

app.get("/", (_req, res) => {
  res.json({ success: true, message: "Odommo server is running" });
});

app.use("/api", routes);

// Keep last
app.use(notFoundHandler);
app.use(errorHandler);

// Vercel picks this file as the entry and needs a default export; locally index.ts starts the server
export default app;
