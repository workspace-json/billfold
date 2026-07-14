export function createCheckoutSession(subtotalCents, currency = "USD") {
  if (currency === "JPY") {
    return {
      currency,
      totalMinorUnits: Math.round(subtotalCents / 100),
    };
  }

  if (currency !== "USD") throw new Error(`Unsupported currency: ${currency}`);

  return {
    currency,
    totalMinorUnits: subtotalCents,
  };
}
