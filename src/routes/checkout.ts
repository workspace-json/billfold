import { createCheckoutSession } from "../auth/session.ts";
import { formatMoney } from "../lib/format.ts";

export function quoteCheckout({ subtotalCents, currency = "USD" }) {
  const normalizedCurrency = currency.toUpperCase();
  const session = createCheckoutSession({ amountCents: subtotalCents, currency: normalizedCurrency });
  return {
    currency: session.currency,
    total: formatMoney(session),
  };
}
