# Provenance

Billfold is an authored checkout scenario. Its application code is maintained as ordinary
TypeScript source; its workspace evidence will be derived from the repository history.

The history builder is the source of truth for the reproducible commit sequence. Every
evidence command recorded in `.agents/workspace.json` must be runnable from the repository
root and reproduce its recorded output exactly.

Generated fields are produced by the published generator. The `manual` section records
human-authored context and executable evidence envelopes; it does not claim measured
strength where none was measured.

## Reproducing the evidence

Every claim in [`.agents/workspace.json`](../.agents/workspace.json) names a read-only
git command and its expected output. Run them from the repository root:

```sh
git log --oneline --format='%h %ad %s' --date=short -- src/routes/checkout.ts src/webhooks/stripe.ts
```

```
1d749f7 2026-06-24 fix: handle duplicate callbacks
29f6f33 2026-04-24 fix: reject malformed callback keys
bedd7b5 2026-04-03 fix: keep checkout attempts distinct
a631320 2026-03-06 fix: normalize callback retries
985b0d4 2026-03-02 Revert "fix: round checkout totals"
05989dc 2026-02-28 fix: round checkout totals
d6d6cb1 2026-02-13 refactor: simplify checkout response
d5ffcd7 2026-02-09 fix: preserve retry attempt numbers
c894d60 2026-01-05 chore: initialize service
```

The two commits the evidence cites by name are also independently inspectable:

```sh
git show --format='%h %ad %s' --date=short --name-only 05989dc
git show --format='%h %ad %s' --date=short --name-only 985b0d4
```

`05989dc` shows the rounding change touching both `docs/OPERATIONS.md` and
`src/routes/checkout.ts`; `985b0d4` shows it being reverted two days later, still
without a change to `src/webhooks/stripe.ts`. That pairing is the entire basis
for the fragility claim — nothing about it is inferred from code structure.

## Reproducing the hook decision

The hook is also runnable standalone, without a live Codex session, once
[`@workspacejson/codex-mcp`](https://github.com/workspace-json/codex-mcp) is
installed (see the README):

```sh
node .codex/workspacejson-codex-mcp/hooks/pre-edit-check.mjs --paths src/routes/checkout.ts
node .codex/workspacejson-codex-mcp/hooks/pre-edit-check.mjs --paths src/routes/checkout.ts src/webhooks/stripe.ts
```

The first call denies (exit code `2`); the second proceeds with a caution
annotation (exit code `0`). A captured, sanitized transcript of both runs is
preserved in [`docs/LIVE-RUN.md`](LIVE-RUN.md) so the outcome is inspectable
without reinstalling the integration.
