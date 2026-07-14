# Controlled checkout proof fixture

This is a small, synthetic, public experimental fixture for demonstrating a
historically coupled checkout change. It is not production software and makes
no claim about production incidents, customers, or support history.

Run the fast check with:

```sh
npm test
```

The Git history deliberately records an incomplete checkout-only currency
change followed by a corrective co-change across checkout, session, and
formatting modules.
