#!/usr/bin/env node
// Deterministic checks for the skill-local harnesses, fixtures and record
// checkers. Runs without a model or network.

import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const node = process.execPath;
const checks = [];
const verify = (name, args, expectFailure = false) => {
  const result = spawnSync(node, args, { cwd: root, encoding: "utf8" });
  const failed = result.status !== 0;
  if (failed !== expectFailure) {
    console.log("  FAIL " + name);
    if (result.stdout) console.log(result.stdout.trim());
    if (result.stderr) console.log(result.stderr.trim());
    checks.push(false);
    return false;
  }
  console.log("  PASS " + name);
  checks.push(true);
  return true;
};
const run = (name, args) => verify(name, args, false);
const mustFail = (name, args) => verify(name, args, true);

run("agent-evals task pack validates", [
  "skills/agent-evals/scripts/run_eval_tasks.cjs",
  "--tasks",
  "skills/agent-evals/assets/eval-tasks.json",
  "--dry-run",
]);

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "agent-skills-tools-"));
try {
  const tasks = path.join(tmp, "tasks.json");
  const report = path.join(tmp, "report.json");
  fs.writeFileSync(
    tasks,
    JSON.stringify({
      schemaVersion: 1,
      target: "deterministic self-test",
      tasks: [{ id: "T1", prompt: "ping", expect: { contains: ["OK"] } }],
    }),
  );
  const ok = run("agent-evals runner executes a task", [
    "skills/agent-evals/scripts/run_eval_tasks.cjs",
    "--tasks",
    tasks,
    "--command",
    "printf 'OK '",
    "--report",
    report,
  ]);
  if (ok) {
    const summary = JSON.parse(fs.readFileSync(report, "utf8"));
    if (summary.verdict !== "verified" || summary.passed !== 1 || summary.failed !== 0) {
      console.log("  FAIL agent-evals report content");
      checks.push(false);
    } else {
      console.log("  PASS agent-evals report content");
      checks.push(true);
    }
  }

  const matrix = JSON.parse(
    fs.readFileSync(path.join(root, "skills/portability/assets/smoke-matrix.example.json"), "utf8"),
  );
  matrix.clients[0].permissionPreservation.ask = "allow";
  const badMatrix = path.join(tmp, "bad-matrix.json");
  fs.writeFileSync(badMatrix, JSON.stringify(matrix));
  mustFail("portability rejects ask/deny downgrade", [
    "skills/portability/scripts/check_portability_matrix.cjs",
    "--matrix",
    badMatrix,
    "--consumer",
    "validation/mock-project",
    "--today",
    "2026-12-18",
  ]);

  const expiredRollout = path.join(tmp, "expired-rollout.md");
  fs.writeFileSync(
    expiredRollout,
    fs
      .readFileSync(path.join(root, "skills/rollout/references/example.md"), "utf8")
      .replace("2026-12-31", "2026-12-01"),
  );
  mustFail("rollout rejects an expired flag", [
    "skills/rollout/scripts/check_flag_cleanup.cjs",
    "--file",
    expiredRollout,
    "--today",
    "2026-12-18",
  ]);

  const serverPack = JSON.parse(
    fs.readFileSync(path.join(root, "skills/mcp-trust-review/assets/negative-test-cases.json"), "utf8"),
  );
  const badServer = path.join(tmp, "unpinned-server.json");
  fs.writeFileSync(badServer, JSON.stringify(serverPack.cases[1].server));
  mustFail("mcp-trust-review blocks unpinned server inventory", [
    "skills/mcp-trust-review/scripts/check_trust_fixtures.cjs",
    "--server",
    badServer,
    "--today",
    "2026-12-18",
  ]);
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}

run("mcp-trust-review negative fixtures", [
  "skills/mcp-trust-review/scripts/check_trust_fixtures.cjs",
  "--cases",
  "skills/mcp-trust-review/assets/negative-test-cases.json",
]);

run("tool-policy permission fixtures", [
  "skills/tool-policy/scripts/check_permission_policy.cjs",
  "--cases",
  "skills/tool-policy/assets/permission-test-cases.json",
]);

run("portability smoke matrix", [
  "skills/portability/scripts/check_portability_matrix.cjs",
  "--matrix",
  "skills/portability/assets/smoke-matrix.example.json",
  "--consumer",
  "validation/mock-project",
  "--today",
  "2026-12-18",
]);

run("skill-authoring lifecycle record", [
  "skills/skill-authoring/scripts/check_lifecycle_record.cjs",
  "--record",
  "skills/skill-authoring/references/example.md",
]);

run("quality report shape", [
  "skills/quality/scripts/check_quality_report.cjs",
  "--file",
  "skills/quality/references/report-example.md",
]);

run("ui-verify check matrix", [
  "skills/ui-verify/scripts/check_ui_matrix.cjs",
  "--file",
  "skills/ui-verify/references/example.md",
]);

run("env-audit surfaces and report", [
  "skills/env-audit/scripts/check_env_surfaces.cjs",
  "--template",
  "validation/mock-project/.env.example",
  "--gitignore",
  "validation/mock-project/.gitignore",
  "--report",
  "skills/env-audit/references/example.md",
]);

run("reliability record", [
  "skills/reliability/scripts/check_reliability_record.cjs",
  "--file",
  "skills/reliability/references/example.md",
]);

run("rollout feature-flag cleanup", [
  "skills/rollout/scripts/check_flag_cleanup.cjs",
  "--file",
  "skills/rollout/references/example.md",
  "--today",
  "2026-12-18",
]);

const failed = checks.filter((ok) => !ok).length;
if (failed) {
  console.error("\n[tools] " + failed + " check(s) failed");
  process.exit(1);
}
console.log("[tools] ok: " + checks.length + " skill tool checks passed");
