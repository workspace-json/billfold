export function formatMoney(minorUnits, currency) {
  if (currency !== "USD") throw new Error(`Unsupported currency: ${currency}`);
  return `$${(minorUnits / 100).toFixed(2)}`;
}
