import { z } from "zod";

// Stripe refuses anything under about $0.50, so ৳100 leaves some room for exchange rates
export const MIN_FUND_TAKA = 100;
export const MAX_FUND_TAKA = 500_000;

export const checkoutSchema = z.object({
  amount: z
    .number("Please enter an amount")
    .int("Please enter whole taka")
    .min(MIN_FUND_TAKA, `The smallest amount is ৳${MIN_FUND_TAKA}`)
    .max(MAX_FUND_TAKA, "The largest amount is ৳5,00,000"),
});

export type CheckoutInput = z.infer<typeof checkoutSchema>;

export const confirmSchema = z.object({
  sessionId: z.string("Session id is required").trim().startsWith("cs_", "Invalid session id").max(200, "Invalid session id"),
});

export type ConfirmInput = z.infer<typeof confirmSchema>;
