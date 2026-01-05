import { formatMoney } from "../lib/format.ts";

export type CheckoutSession = {
  amount: number;
  currency: "JPY" | "USD";
  idempotencyKey: string;
  total: string;
};

export function createCheckoutSession(input: Omit<CheckoutSession, "total">): CheckoutSession {
  return { ...input, total: formatMoney(input.amount, input.currency) };
}
