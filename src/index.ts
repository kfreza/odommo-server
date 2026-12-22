import { app } from "./app";
import { env } from "./config/env";
import { connectDb } from "./config/db";

// Local: connect the DB, then listen. Vercel: only export the app.
if (!env.isVercel) {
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
}

// Vercel's Express entry needs a default export
export default app;
