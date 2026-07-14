export function formatMoney({ totalMinorUnits: minorUnits, currency }) {
  if (currency === "JPY") return `¥${minorUnits}`;
  if (currency !== "USD") throw new Error(`Unsupported currency: ${currency}`);
  return `$${(minorUnits / 100).toFixed(2)}`;
}
