export type CheckoutSession = {
  customerId: string;
  expiresAt: Date;
  issuedAt: Date;
};

export function createCheckoutSession(customerId: string): CheckoutSession {
  const issuedAt = new Date();
  return { customerId, expiresAt: new Date(issuedAt.getTime() + 30 * 60 * 1000), issuedAt };
}
