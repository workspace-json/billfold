import { describe, expect, it } from "vitest";
import { createCheckout } from "../src/routes/checkout.ts";

describe("checkout", () => {
  it("creates a retryable USD checkout", () => {
    expect(createCheckout({ attemptNumber: 2, currency: "USD", orderId: "ord_42", subtotalCents: 1234 })).toMatchObject({
      amount: 1234,
      currency: "USD",
      idempotencyKey: "ord_42:2",
    });
  });
});
