import { describe, expect, it } from "vitest";
import { readCheckoutAttempt } from "../src/webhooks/stripe.ts";

describe("Stripe webhooks", () => {
  it("recovers an order and attempt from an idempotency key", () => {
    expect(readCheckoutAttempt("ord_42:2")).toEqual({ orderId: "ord_42", attemptNumber: 2 });
  });
});
