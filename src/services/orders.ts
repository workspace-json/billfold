import { db } from "../db/client.ts";
import type { OrderRecord } from "../db/schema.ts";

export function createOrder(order: OrderRecord) {
  return db.saveOrder(order);
}
