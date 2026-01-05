import { db } from "../db/client.ts";

export function recordPendingPayment(orderId: string, idempotencyKey: string) {
  return db.saveAttempt({ idempotencyKey, orderId, status: "pending" });
}
