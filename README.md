# Controlled checkout proof fixture

This is a small, synthetic, public experimental fixture for demonstrating a
historically coupled checkout change. It is not production software and makes
no claim about production incidents, customers, support history, or model
performance.

Run the fast check with:

```sh
npm test
```

The Git history deliberately records an incomplete checkout-only currency
change followed by a corrective co-change across checkout, session, and
formatting modules. `.agents/workspace.json` is derived only from that public
history and the preserved failed test output; it contains no supplied tier or
confidence value.

## Reproduce the controlled scenario

```sh
# Show the intentionally incomplete patch.
git show --stat 90eee28
git switch --detach 90eee28
npm test # expected: the JPY assertion fails

# Return to the frozen known-good baseline.
git switch --detach fixture-v1
npm test # expected: both checkout tests pass
```

The annotated `fixture-v1` tag records the exact frozen commit plus the
workspace artifact's Git blob and SHA-256 values.
