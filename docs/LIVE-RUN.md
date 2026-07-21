# Live-Run Record (sanitized)

A captured transcript of the [`What to try`](../README.md#what-to-try) walkthrough,
produced by invoking the standalone hook CLI directly against this repository's
checked-in `.agents/workspace.json`. The JSON `hookSpecificOutput` shape and exit
codes below are exactly what the Codex `PreToolUse` hook emits during a real
session — the standalone CLI is the same code path, run without Codex attached.

This transcript has been checked for local-machine leakage (paths, hostnames,
usernames) before being committed. If you want a live transcript instead of this
recorded one, install the integration per the README and run the two commands
yourself.

- Billfold commit: `5e97f1dc9e6a41eb80d2d6eb80d5ef703cbe1cde`
- Integration: `@workspacejson/codex-mcp@0.1.8`
- Execution surface: standalone hook CLI
- Scope: decision-logic verification, not live Codex wiring

## Run 1 — checkout-only changeset (expected: deny)

```sh
node .codex/workspacejson-codex-mcp/hooks/pre-edit-check.mjs --paths src/routes/checkout.ts
```

```json
{"hookSpecificOutput":{"hookEventName":"PreToolUse","permissionDecision":"deny","permissionDecisionReason":"BLOCK [tier OBSERVED]: src/routes/checkout.ts is fragile (Checkout constructs a retry key that Stripe parses independently; the historical rounding change also showed that a route-only update can alter the charged amount.) and historically co-changes with src/webhooks/stripe.ts, which this change omits. Evidence: Checkout and the Stripe webhook have a repeated co-change history.; The 2026-02-28 rounding change modified checkout before it was reverted on 2026-03-02.; The dated rounding change was reverted by a later checkout change.. Include the recorded co-change partners, or stop and review the exception with a human."}}
```

Exit code: `2`

## Run 2 — checkout + Stripe webhook changeset (expected: proceed with caution)

```sh
node .codex/workspacejson-codex-mcp/hooks/pre-edit-check.mjs --paths src/routes/checkout.ts src/webhooks/stripe.ts
```

```json
{"hookSpecificOutput":{"hookEventName":"PreToolUse","additionalContext":"CAUTION [tier OBSERVED]: src/routes/checkout.ts is fragile (Checkout constructs a retry key that Stripe parses independently; the historical rounding change also showed that a route-only update can alter the charged amount.). Evidence: Checkout and the Stripe webhook have a repeated co-change history.; The 2026-02-28 rounding change modified checkout before it was reverted on 2026-03-02.; The dated rounding change was reverted by a later checkout change.. Prefer minimal, well-tested changes. Co-change partners present in changeset: src/webhooks/stripe.ts."}}
```

Exit code: `0`

## Scope note

These runs exercise the standalone CLI fallback (`pre-edit-check.mjs --paths ...`),
not a live Codex `apply_patch` call. They confirm the hook's decision logic against
this repository's evidence; they do not confirm Codex's own `PreToolUse` wiring,
which only a live Codex session exercises. They also do not confirm — and are not
offered as proof of — whether a given patch's *content* is semantically correct;
see [`README.md`](../README.md#expected-behavior) for that boundary.
