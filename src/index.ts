import { app } from "./app";
import { env } from "./config/env";
import { connectDb } from "./config/db";

// Local: connect the DB, then listen. Vercel: only export the app.
if (!env.isVercel) {
  connectDb()
    .then(() => {
      console.log("MongoDB connected");
      app.listen(env.port, () => {
        console.log(`Odommo server listening on http://localhost:${env.port}`);
      });
    })
    .catch((error) => {
      console.error("MongoDB connection failed:", error.message);
      process.exit(1);
    });
}

// Vercel's Express entry needs a default export
export default app;
