export function createCheckoutSession({ amountCents, currency = "USD" }) {
  if (currency === "JPY") {
    return { currency, totalMinorUnits: Math.round(amountCents / 100) };
  }
  if (currency !== "USD") throw new Error(`Unsupported currency: ${currency}`);
  return {
    currency,
    totalMinorUnits: amountCents,
  };
}
