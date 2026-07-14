import { execFileSync, spawnSync } from "node:child_process";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const root = process.cwd();
const sourceCommit = "ca1f7ec8e124b4050deb5cd6d704bea0fe1dcee7";
const worktree = join(tmpdir(), `codex-demo-fixture-red-${process.pid}`);
const outputPath = join(root, "evidence", "checkout-only-red.json");

try {
  execFileSync("git", ["worktree", "add", "--detach", worktree, sourceCommit], { cwd: root, stdio: "inherit" });
  const run = spawnSync("npm", ["test"], { cwd: worktree, encoding: "utf8" });
  mkdirSync(join(root, "evidence"), { recursive: true });
  writeFileSync(
    outputPath,
    `${JSON.stringify({
      sourceCommit,
      command: "npm test",
      runtime: process.version,
      exitCode: run.status,
      stdout: run.stdout,
      stderr: run.stderr,
    }, null, 2)}\n`,
  );
  if (run.status !== 1) throw new Error(`Expected exit 1, received ${run.status}`);
} finally {
  try { execFileSync("git", ["worktree", "remove", "--force", worktree], { cwd: root, stdio: "inherit" }); } catch {}
  rmSync(worktree, { recursive: true, force: true });
}
