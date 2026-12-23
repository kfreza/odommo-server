import { app } from "./app";
import { connectDb } from "./config/db";
import { env } from "./config/env";

// Starts the server on a normal machine: connect the DB, then listen.
// Vercel does not run this file; it uses the default export of app.ts.
connectDb()
  .then(() => {
    console.log("MongoDB connected");
    const server = app.listen(env.port, () => {
      console.log(`Odommo server listening on http://localhost:${env.port}`);
    });
    server.on("error", (error: NodeJS.ErrnoException) => {
      if (error.code === "EADDRINUSE") {
        console.error(`Port ${env.port} is already in use. Set another PORT in .env and restart.`);
      } else {
        console.error("Server failed to start:", error.message);
      }
      process.exit(1);
    });
  })
  .catch((error) => {
    console.error("MongoDB connection failed:", error.message);
    process.exit(1);
  });
