export type OrderRecord = {
  currency: "JPY" | "USD";
  id: string;
  subtotalCents: number;
};

export type PaymentAttempt = {
  idempotencyKey: string;
  orderId: string;
  status: "pending" | "succeeded";
};
