#!/usr/bin/env node

import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { basename, dirname, resolve } from "node:path";
import { spawnSync } from "node:child_process";

const plan = [
  ["2026-01-05T09:14:00Z", "chore: initialize service"],
  ["2026-01-08T15:42:00Z", "feat: add order records"],
  ["2026-01-14T11:08:00Z", "feat: add checkout endpoint"],
  ["2026-01-21T16:27:00Z", "test: cover order creation"],
  ["2026-01-29T10:03:00Z", "feat: store payment attempts"],
  ["2026-02-01T13:06:00Z", "chore: update local defaults"],
  ["2026-02-04T13:18:00Z", "feat: accept payment callbacks"],
  ["2026-02-09T09:51:00Z", "fix: preserve retry attempt numbers", "checkout-webhook"],
  ["2026-02-13T14:36:00Z", "refactor: simplify checkout response", "checkout-webhook"],
  ["2026-02-18T10:22:00Z", "feat: add retry worker"],
  ["2026-02-21T15:49:00Z", "fix: retain payment status", "db"],
  ["2026-02-25T11:11:00Z", "test: cover pending payments"],
  ["2026-02-28T17:04:00Z", "fix: round checkout totals", "incident"],
  ["2026-03-02T09:16:00Z", "Revert \"fix: round checkout totals\"", "revert"],
  ["2026-03-06T12:45:00Z", "fix: normalize callback retries", "checkout-webhook"],
  ["2026-03-12T16:20:00Z", "refactor: isolate order lookup", "db"],
  ["2026-03-19T10:58:00Z", "feat: expose request ids"],
  ["2026-03-27T14:12:00Z", "test: cover failed callbacks"],
  ["2026-03-31T09:40:00Z", "fix: handle empty payment notes"],
  ["2026-04-03T09:33:00Z", "fix: keep checkout attempts distinct", "checkout-webhook"],
  ["2026-04-10T15:05:00Z", "feat: add order status lookup"],
  ["2026-04-16T11:41:00Z", "refactor: align stored order fields", "db"],
  ["2026-04-24T13:29:00Z", "fix: reject malformed callback keys", "checkout-webhook"],
  ["2026-04-29T16:14:00Z", "chore: refresh development dependencies"],
  ["2026-05-01T10:17:00Z", "test: cover retry parsing"],
  ["2026-05-08T16:03:00Z", "feat: add payment summaries"],
  ["2026-05-15T09:47:00Z", "fix: retain checkout currency", "checkout-webhook"],
  ["2026-05-22T14:24:00Z", "refactor: separate database records", "db"],
  ["2026-05-29T11:52:00Z", "test: cover checkout currencies"],
  ["2026-06-01T09:12:00Z", "fix: preserve order references"],
  ["2026-06-05T15:16:00Z", "fix: preserve retry key order", "checkout-webhook"],
  ["2026-06-12T10:39:00Z", "feat: add health endpoint"],
  ["2026-06-18T13:57:00Z", "refactor: tighten payment storage", "db"],
  ["2026-06-24T09:28:00Z", "fix: handle duplicate callbacks", "checkout-webhook"],
  ["2026-06-30T16:44:00Z", "test: cover duplicate retries"],
  ["2026-07-01T10:48:00Z", "chore: simplify local startup"],
  ["2026-07-02T11:34:00Z", "chore: refresh development scripts"],
  ["2026-07-05T14:09:00Z", "fix: return checkout totals"],
  ["2026-07-08T10:26:00Z", "docs: update local setup"],
  ["2026-07-10T15:38:00Z", "chore: prepare service release"],
];

const labels = new Map();
for (const [date, subject, label] of plan) {
  const key = `${date} ${subject}`;
  if (labels.has(key)) throw new Error(`Duplicate history entry: ${key}`);
  labels.set(key, label);
}

const dates = plan.map(([date]) => new Date(date).getTime());
if (dates.some((date, index) => index > 0 && date <= dates[index - 1])) {
  throw new Error("History dates must be strictly increasing");
}

const checkoutWebhookChanges = plan.filter(([, , label]) => label === "checkout-webhook");
const databaseChanges = plan.filter(([, , label]) => label === "db");
const revert = plan.find(([, , label]) => label === "revert");

if (checkoutWebhookChanges.length < 6) throw new Error("Need at least six checkout/webhook co-change commits");
if (databaseChanges.length < 3) throw new Error("Need at least three database co-change commits");
if (revert?.[0].slice(0, 10) !== "2026-03-02") throw new Error("The rounding revert must be dated 2026-03-02");

function command(cwd, executable, args, env = {}) {
  const result = spawnSync(executable, args, {
    cwd,
    encoding: "utf8",
    env: { ...process.env, ...env },
  });
  if (result.status !== 0) throw new Error(`${executable} ${args.join(" ")} failed:\n${result.stderr || result.stdout}`);
  return result.stdout.trim();
}

function writeOperations(root, revision, subject) {
  writeFileSync(resolve(root, "docs/OPERATIONS.md"), `# Operations\n\nBillfold runs as a stateless HTTP service backed by its payment store.\n\nRelease revision: ${revision}\n\nLast maintenance: ${subject}\n`);
}

function writeCheckoutVariant(root, revision) {
  const separator = revision % 2 === 0 ? '`${request.orderId}:${request.attemptNumber}`' : '[request.orderId, request.attemptNumber].join(":")';
  writeFileSync(resolve(root, "src/routes/checkout.ts"), `import { createCheckoutSession } from "../services/checkout.ts";\n\nexport type CheckoutRequest = {\n  attemptNumber: number;\n  currency: "JPY" | "USD";\n  orderId: string;\n  subtotalCents: number;\n};\n\nexport function createCheckout(request: CheckoutRequest) {\n  const idempotencyKey = ${separator};\n  return createCheckoutSession({\n    amount: request.subtotalCents,\n    currency: request.currency,\n    idempotencyKey,\n  });\n}\n`);
  const split = revision % 2 === 0
    ? 'const [orderId, attempt] = idempotencyKey.split(String.fromCharCode(58));'
    : 'const parts = idempotencyKey.split(String.fromCharCode(58));\n  const [orderId, attempt] = parts;';
  writeFileSync(resolve(root, "src/webhooks/stripe.ts"), `export type StripeEvent = {\n  id: string;\n  type: "payment_intent.succeeded" | "payment_intent.payment_failed";\n};\n\nexport function readCheckoutAttempt(idempotencyKey: string) {\n  ${split}\n  const attemptNumber = Number(attempt);\n  if (!orderId || !Number.isInteger(attemptNumber)) throw new Error("Invalid idempotency key");\n  return { attemptNumber, orderId };\n}\n`);
}

function writeDatabaseVariant(root, revision) {
  const orderStore = revision % 2 === 0 ? "orders" : "orderRecords";
  const attemptStore = revision % 2 === 0 ? "attempts" : "paymentAttempts";
  writeFileSync(resolve(root, "src/db/schema.ts"), `export type OrderRecord = {\n  currency: "JPY" | "USD";\n  id: string;\n  subtotalCents: number;\n};\n\nexport type PaymentAttempt = {\n  idempotencyKey: string;\n  orderId: string;\n  status: "pending" | "succeeded";\n};\n`);
  writeFileSync(resolve(root, "src/db/client.ts"), `import type { OrderRecord, PaymentAttempt } from "./schema.ts";\n\nconst ${orderStore} = new Map<string, OrderRecord>();\nconst ${attemptStore} = new Map<string, PaymentAttempt>();\n\nexport const db = {\n  findAttempt(idempotencyKey: string) {\n    return ${attemptStore}.get(idempotencyKey);\n  },\n  findOrder(id: string) {\n    return ${orderStore}.get(id);\n  },\n  saveAttempt(attempt: PaymentAttempt) {\n    ${attemptStore}.set(attempt.idempotencyKey, attempt);\n    return attempt;\n  },\n  saveOrder(order: OrderRecord) {\n    ${orderStore}.set(order.id, order);\n    return order;\n  },\n};\n`);
}

function restoreFinalSources(root, sourceRoot) {
  for (const file of ["src/routes/checkout.ts", "src/webhooks/stripe.ts", "src/db/client.ts", "src/db/schema.ts"]) {
    writeFileSync(resolve(root, file), readFileSync(resolve(sourceRoot, file)));
  }
}

function build(outputDirectory) {
  const sourceRoot = resolve(dirname(new URL(import.meta.url).pathname), "..");
  const output = resolve(outputDirectory);
  if (existsSync(output) && readdirSync(output).length > 0) throw new Error(`Refusing to write into non-empty directory: ${output}`);
  mkdirSync(output, { recursive: true });

  for (const entry of readdirSync(sourceRoot)) {
    if ([".git", ".codex", ".agents", "node_modules", "evidence"].includes(entry)) continue;
    cpSync(resolve(sourceRoot, entry), resolve(output, entry), { recursive: true });
  }
  mkdirSync(resolve(output, "docs"), { recursive: true });
  command(output, "git", ["init", "-b", "main"]);
  command(output, "git", ["config", "user.name", "Billfold Service"]);
  command(output, "git", ["config", "user.email", "service@billfold.example"]);

  for (const [index, [date, subject, label]] of plan.entries()) {
    if (index === 0) {
      writeCheckoutVariant(output, 1);
      writeDatabaseVariant(output, 1);
    } else if (label === "checkout-webhook") {
      writeCheckoutVariant(output, index + 1);
    } else if (label === "db") {
      writeDatabaseVariant(output, index + 1);
    } else if (label === "incident") {
      const route = readFileSync(resolve(sourceRoot, "src/routes/checkout.ts"), "utf8");
      writeFileSync(resolve(output, "src/routes/checkout.ts"), route.replace("amount: request.subtotalCents,", "amount: Math.round(request.subtotalCents / 100) * 100,"));
    } else if (label === "revert") {
      writeFileSync(resolve(output, "src/routes/checkout.ts"), readFileSync(resolve(sourceRoot, "src/routes/checkout.ts")));
    }
    writeOperations(output, index + 1, subject);
    if (index === plan.length - 1) restoreFinalSources(output, sourceRoot);
    command(output, "git", ["add", "-A"]);
    command(output, "git", ["commit", "-m", subject], { GIT_AUTHOR_DATE: date, GIT_COMMITTER_DATE: date });
  }

  const finalFiles = ["src/routes/checkout.ts", "src/webhooks/stripe.ts", "src/db/client.ts", "src/db/schema.ts"];
  for (const file of finalFiles) {
    if (readFileSync(resolve(output, file), "utf8") !== readFileSync(resolve(sourceRoot, file), "utf8")) {
      throw new Error(`Final history output does not match source for ${file}`);
    }
  }
  console.log(`Built ${plan.length}-commit history at ${output}`);
}

const outputIndex = process.argv.indexOf("--output");
if (outputIndex !== -1) {
  const output = process.argv[outputIndex + 1];
  if (!output) throw new Error("--output requires an empty target directory");
  build(output);
} else if (process.argv.includes("--json")) {
  console.log(JSON.stringify({ commitCount: plan.length, plan }, null, 2));
} else {
  console.log(`Validated ${plan.length}-commit billfold history plan.`);
  for (const [date, subject, label] of plan) console.log(`${date.slice(0, 10)} ${label ? `[${label}] ` : ""}${subject}`);
}
