import { createCheckoutSession } from "../services/checkout.ts";

export type CheckoutRequest = {
  attemptNumber: number;
  currency: "JPY" | "USD";
  orderId: string;
  subtotalCents: number;
};

export function createCheckout(request: CheckoutRequest) {
  const idempotencyKey = `${request.orderId}:${request.attemptNumber}`;
  return createCheckoutSession({
    amount: Math.round(request.subtotalCents / 100) * 100,
    currency: request.currency,
    idempotencyKey,
  });
}
