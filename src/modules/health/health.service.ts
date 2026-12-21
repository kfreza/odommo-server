import { connectDb } from "../../config/db";

export const checkDatabase = async () => {
  const db = await connectDb();
  await db.command({ ping: 1 });
  return { database: "connected", time: new Date().toISOString() };
};
