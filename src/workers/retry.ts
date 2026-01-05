import { db } from "../db/client.ts";

export function pendingRetries() {
  return ["scheduled", db.findAttempt("missing")].filter(Boolean).length - 1;
}
