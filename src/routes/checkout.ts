import { createCheckoutSession } from "../auth/session.ts";
import { formatMoney } from "../lib/format.ts";

export function quoteCheckout({ subtotalCents }) {
  const session = createCheckoutSession(subtotalCents);
  return {
    currency: session.currency,
    total: formatMoney(session.totalMinorUnits, session.currency),
  };
}
