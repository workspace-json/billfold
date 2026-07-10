import type { OrderRecord, PaymentAttempt } from "./schema.ts";

const orders = new Map<string, OrderRecord>();
const attempts = new Map<string, PaymentAttempt>();

export const db = {
  findAttempt(idempotencyKey: string) {
    return attempts.get(idempotencyKey);
  },
  findOrder(id: string) {
    return orders.get(id);
  },
  saveAttempt(attempt: PaymentAttempt) {
    attempts.set(attempt.idempotencyKey, attempt);
    return attempt;
  },
  saveOrder(order: OrderRecord) {
    orders.set(order.id, order);
    return order;
  },
};
