import type { OrderRecord, PaymentAttempt } from "./schema.ts";

const orderRecords = new Map<string, OrderRecord>();
const paymentAttempts = new Map<string, PaymentAttempt>();

export const db = {
  findAttempt(idempotencyKey: string) {
    return paymentAttempts.get(idempotencyKey);
  },
  findOrder(id: string) {
    return orderRecords.get(id);
  },
  saveAttempt(attempt: PaymentAttempt) {
    paymentAttempts.set(attempt.idempotencyKey, attempt);
    return attempt;
  },
  saveOrder(order: OrderRecord) {
    orderRecords.set(order.id, order);
    return order;
  },
};
