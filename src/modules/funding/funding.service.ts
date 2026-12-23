import { ObjectId } from "mongodb";
import Stripe from "stripe";
import { fundingsCollection } from "../../config/db";
import { env } from "../../config/env";
import { stripe } from "../../config/stripe";
import type { AuthUser } from "../../types/auth";
import type { Funding } from "../../types/models";
import { AppError } from "../../utils/app-error";
import { buildMeta, getPagination, type PageQuery } from "../../utils/pagination";
import { normalizeUrl } from "../../utils/url";

const CURRENCY = "bdt";
const PAISA_PER_TAKA = 100; // Stripe counts in the smallest unit
const PROJECT = "odommo"; // the Stripe account is shared with other projects

// Emails and payment ids stay on the server: every logged-in user can see this list
const toPublicFunding = ({ _id, userName, amount, createdAt }: Funding) => ({
  id: _id.toString(),
  userName,
  amount,
  createdAt,
});

// Send people back to the site they came from, but only if it is one of ours
const getReturnUrl = (origin: string | undefined) => {
  const site = origin ? normalizeUrl(origin) : "";
  return `${env.clientUrls.includes(site) ? site : env.clientUrls[0]}/funding`;
};

// Creates a Stripe Checkout page and returns its address. Nothing is saved until the payment is confirmed.
export const createCheckout = async (user: AuthUser, amount: number, origin: string | undefined) => {
  const returnUrl = getReturnUrl(origin);
  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    customer_email: user.email,
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency: CURRENCY,
          unit_amount: amount * PAISA_PER_TAKA,
          product_data: { name: "Odommo funding", description: "Helps us connect blood donors with people in need" },
        },
      },
    ],
    // Stripe replaces {CHECKOUT_SESSION_ID} with the real id
    success_url: `${returnUrl}?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${returnUrl}?canceled=1`,
    // The Stripe account belongs to more than one project, so its own name would confuse people here
    branding_settings: { display_name: "Odommo", button_color: "#b91c1c" },
    metadata: { project: PROJECT, userId: user.id },
    payment_intent_data: { description: "Odommo funding", metadata: { project: PROJECT, userId: user.id } },
  });
  if (!session.url) throw new AppError(502, "Stripe did not return a payment page. Please try again.");
  return { url: session.url };
};

const retrieveSession = async (sessionId: string) => {
  try {
    return await stripe.checkout.sessions.retrieve(sessionId);
  } catch (error) {
    if (error instanceof Stripe.errors.StripeInvalidRequestError) throw new AppError(404, "Payment not found");
    throw error;
  }
};

// Called when the user comes back from Stripe. The amount and the "paid" status are read from Stripe,
// never from the browser. Safe to call again: the transaction id is unique, so a reload saves nothing twice.
export const confirmFunding = async (user: AuthUser, sessionId: string) => {
  const session = await retrieveSession(sessionId);

  if (session.metadata?.project !== PROJECT) throw new AppError(404, "Payment not found");
  if (session.metadata.userId !== user.id) throw new AppError(403, "Forbidden: this is not your payment");
  if (session.payment_status !== "paid" || !session.amount_total || session.currency !== CURRENCY) {
    throw new AppError(409, "This payment is not complete");
  }

  const intent = session.payment_intent;
  const transactionId = typeof intent === "string" ? intent : (intent?.id ?? session.id);
  const collection = await fundingsCollection();
  await collection.updateOne(
    { transactionId },
    {
      $setOnInsert: {
        _id: new ObjectId(),
        userId: user.id,
        userName: user.name,
        userEmail: user.email,
        amount: session.amount_total / PAISA_PER_TAKA,
        createdAt: new Date(session.created * 1000),
      },
    },
    { upsert: true },
  ).catch((error: { code?: number }) => {
    // Two confirmations at the same moment: the other one saved it
    if (error.code !== 11000) throw error;
  });

  const funding = await collection.findOne({ transactionId });
  if (!funding) throw new AppError(500, "The payment could not be saved");
  return toPublicFunding(funding);
};

export const getFundings = async (query: PageQuery) => {
  const collection = await fundingsCollection();
  const { skip, limit } = getPagination(query);
  const [fundings, total] = await Promise.all([
    collection.find().sort({ createdAt: -1, _id: -1 }).skip(skip).limit(limit).toArray(),
    collection.countDocuments(),
  ]);
  return { data: fundings.map(toPublicFunding), meta: buildMeta(query, total) };
};
