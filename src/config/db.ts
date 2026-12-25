import dns from "node:dns";
import { Db, MongoClient } from "mongodb";
import { env } from "./env";
import { COLLECTIONS } from "../constants";
import type { DonationRequest, Funding, User, VolunteerRequest } from "../types/models";

// Some local networks fail Atlas SRV lookups; use public DNS locally only
if (!env.isVercel) {
  dns.setServers(["8.8.8.8", "8.8.4.4"]);
  dns.promises.setServers(["8.8.8.8", "8.8.4.4"]);
}

// Reuse one connection across serverless invocations
const globalCache = globalThis as typeof globalThis & {
  dbPromise?: Promise<Db>;
};

const ensureIndexes = async (db: Db) => {
  await Promise.all([
    db.collection(COLLECTIONS.donationRequests).createIndexes([
      { key: { requesterEmail: 1, createdAt: -1 } },
      { key: { status: 1, createdAt: -1 } },
      { key: { "donor.id": 1, createdAt: -1 } },
    ]),
    db.collection(COLLECTIONS.users).createIndexes([{ key: { bloodGroup: 1, district: 1, upazila: 1 } }]),
    db.collection(COLLECTIONS.fundings).createIndexes([{ key: { transactionId: 1 }, unique: true }]),
    db.collection(COLLECTIONS.volunteerRequests).createIndexes([
      { key: { status: 1, createdAt: -1 } },
      // At most one pending application per user
      { key: { userId: 1 }, unique: true, partialFilterExpression: { status: "pending" } },
    ]),
  ]);
};

const createConnection = async (): Promise<Db> => {
  const client = new MongoClient(env.mongoUri);
  await client.connect();

  const db = client.db(env.dbName);
  await ensureIndexes(db);
  return db;
};

export const connectDb = (): Promise<Db> => {
  if (!globalCache.dbPromise) {
    globalCache.dbPromise = createConnection().catch((error) => {
      // Allow a retry on the next call
      globalCache.dbPromise = undefined;
      throw error;
    });
  }
  return globalCache.dbPromise;
};

/* ---------- typed collection getters ---------- */

export const usersCollection = async () => (await connectDb()).collection<User>(COLLECTIONS.users);

export const donationRequestsCollection = async () =>
  (await connectDb()).collection<DonationRequest>(COLLECTIONS.donationRequests);

export const fundingsCollection = async () => (await connectDb()).collection<Funding>(COLLECTIONS.fundings);

export const volunteerRequestsCollection = async () =>
  (await connectDb()).collection<VolunteerRequest>(COLLECTIONS.volunteerRequests);
