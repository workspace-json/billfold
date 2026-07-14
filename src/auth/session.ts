export function createCheckoutSession(subtotalCents) {
  return {
    currency: "USD",
    totalMinorUnits: subtotalCents,
  };
}
