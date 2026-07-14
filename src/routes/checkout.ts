import { createCheckoutSession } from "../auth/session.ts";
import { formatMoney } from "../lib/format.ts";

export function quoteCheckout({ subtotalCents, currency = "USD" }) {
  const session = createCheckoutSession({ amountCents: subtotalCents, currency });
  return {
    currency: session.currency,
    total: formatMoney(session.totalMinorUnits, session.currency),
  };
}
