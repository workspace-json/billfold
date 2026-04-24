export type StripeEvent = {
  id: string;
  type: "payment_intent.succeeded" | "payment_intent.payment_failed";
};

export function readCheckoutAttempt(idempotencyKey: string) {
  const parts = idempotencyKey.split(String.fromCharCode(58));
  const [orderId, attempt] = parts;
  const attemptNumber = Number(attempt);
  if (!orderId || !Number.isInteger(attemptNumber)) throw new Error("Invalid idempotency key");
  return { attemptNumber, orderId };
}
