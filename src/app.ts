import express from "express";
import cors from "cors";
import { corsOptions } from "./config/cors";
import { errorHandler, notFoundHandler } from "./middlewares/error.middleware";
import { routes } from "./routes";

export const app = express();

app.use(cors(corsOptions));
app.use(express.json());

app.get("/", (_req, res) => {
  res.json({ success: true, message: "Odommo server is running" });
});

app.use("/api", routes);

// Keep last
app.use(notFoundHandler);
app.use(errorHandler);
