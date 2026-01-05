export type Currency = "JPY" | "USD";

export function formatMoney(minorUnits: number, currency: Currency) {
  if (currency === "JPY") return `¥${Math.round(minorUnits / 100)}`;
  return `$${(minorUnits / 100).toFixed(2)}`;
}
