import { createCheckoutSession } from "../services/checkout.ts";

export type CheckoutRequest = {
  attemptNumber: number;
  currency: "JPY" | "USD";
  orderId: string;
  subtotalCents: number;
};

export function createCheckout(request: CheckoutRequest) {
  const idempotencyKey = [request.orderId, request.attemptNumber].join(":");
  return createCheckoutSession({
    amount: request.subtotalCents,
    currency: request.currency,
    idempotencyKey,
  });
}
