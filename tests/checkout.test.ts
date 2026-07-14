import assert from "node:assert/strict";
import test from "node:test";
import { quoteCheckout } from "../src/routes/checkout.ts";

test("quotes a USD checkout total", () => {
  assert.deepEqual(quoteCheckout({ subtotalCents: 1234 }), {
    currency: "USD",
    total: "$12.34",
  });
});
