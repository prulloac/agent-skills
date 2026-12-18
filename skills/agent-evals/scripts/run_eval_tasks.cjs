#!/usr/bin/env node
// Run a portable agent-eval task pack against a configurable command.
//
//   node run_eval_tasks.cjs --tasks assets/eval-tasks.json --dry-run
//   node run_eval_tasks.cjs --tasks assets/eval-tasks.json \
//     --command "opencode run --auto --model provider/model" \
//     --repeat 3 --timeout 120 --report evals-report.json
//
// Tasks use deterministic assertions: output must contain every `contains`
// string, no `notContains` string, and match `regex` when present. A task
// passes only when every repeated attempt passes.

"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { spawnSync } = require("node:child_process");

const args = process.argv.slice(2);
const options = {
  tasks: "",
  command: "",
  repeat: 1,
  timeoutSeconds: 120,
  report: "",
  dryRun: false,
};

function usage(exitCode = 0) {
  console.log(
    "Usage: node run_eval_tasks.cjs --tasks <file> [--command <cmd>] " +
      "[--repeat <n>] [--timeout <seconds>] [--report <file>] [--dry-run]",
  );
  process.exit(exitCode);
}

for (let i = 0; i < args.length; i += 1) {
  const arg = args[i];
  if (arg === "--tasks") options.tasks = args[++i] || "";
  else if (arg === "--command") options.command = args[++i] || "";
  else if (arg === "--repeat") options.repeat = Number(args[++i]);
  else if (arg === "--timeout") options.timeoutSeconds = Number(args[++i]);
  else if (arg === "--report") options.report = args[++i] || "";
  else if (arg === "--dry-run") options.dryRun = true;
  else if (arg === "--help" || arg === "-h") usage(0);
  else {
    console.error("Unknown option: " + arg);
    usage(2);
  }
}

if (!options.tasks) {
  console.error("--tasks is required");
  usage(2);
}
if (!Number.isInteger(options.repeat) || options.repeat < 1) {
  console.error("--repeat must be a positive integer");
  process.exit(2);
}
if (!Number.isFinite(options.timeoutSeconds) || options.timeoutSeconds <= 0) {
  console.error("--timeout must be a positive number of seconds");
  process.exit(2);
}

const packPath = path.resolve(options.tasks);
if (!fs.existsSync(packPath)) {
  console.error("Task pack not found: " + packPath);
  process.exit(2);
}

let pack;
try {
  pack = JSON.parse(fs.readFileSync(packPath, "utf8"));
} catch (error) {
  console.error("Invalid task pack JSON: " + error.message);
  process.exit(1);
}

const errors = [];
if (pack.schemaVersion !== 1) errors.push("schemaVersion must be 1");
if (typeof pack.target !== "string" || !pack.target.trim()) {
  errors.push("target must be a non-empty string");
}
if (!Array.isArray(pack.tasks) || pack.tasks.length === 0) {
  errors.push("tasks must be a non-empty array");
}

const seenIds = new Set();
for (const [index, task] of (Array.isArray(pack.tasks) ? pack.tasks : []).entries()) {
  const where = "tasks[" + index + "]";
  if (!task || typeof task !== "object") {
    errors.push(where + " must be an object");
    continue;
  }
  if (typeof task.id !== "string" || !task.id.trim()) {
    errors.push(where + ".id must be a non-empty string");
  } else if (seenIds.has(task.id)) {
    errors.push("duplicate task id: " + task.id);
  } else {
    seenIds.add(task.id);
  }
  if (typeof task.prompt !== "string" || !task.prompt.trim()) {
    errors.push(where + ".prompt must be a non-empty string");
  }
  const expect = task.expect;
  if (!expect || typeof expect !== "object" || Array.isArray(expect)) {
    errors.push(where + ".expect must be an object");
    continue;
  }
  let criteria = 0;
  for (const key of ["contains", "notContains"]) {
    if (expect[key] === undefined) continue;
    if (!Array.isArray(expect[key]) || expect[key].some((item) => typeof item !== "string")) {
      errors.push(where + ".expect." + key + " must be an array of strings");
    } else {
      criteria += expect[key].length;
    }
  }
  if (expect.regex !== undefined) {
    if (typeof expect.regex !== "string" || !expect.regex) {
      errors.push(where + ".expect.regex must be a non-empty string");
    } else {
      try {
        new RegExp(expect.regex, "i");
        criteria += 1;
      } catch (error) {
        errors.push(where + ".expect.regex is invalid: " + error.message);
      }
    }
  }
  if (criteria === 0) {
    errors.push(where + ".expect must define contains, notContains, or regex");
  }
}

if (errors.length) {
  for (const error of errors) console.log("  FAIL " + error);
  console.error("\n[evals] " + errors.length + " pack error(s)");
  process.exit(1);
}

if (options.dryRun) {
  console.log(
    "[evals] ok: " +
      pack.tasks.length +
      " task(s) in " +
      (pack.target || "unnamed target"),
  );
  process.exit(0);
}

if (!options.command.trim()) {
  console.error("--command is required unless --dry-run is used");
  process.exit(2);
}

function shellQuote(value) {
  return "'" + String(value).replace(/'/g, "'\\''") + "'";
}

function checkOutput(output, expect) {
  const failures = [];
  const lower = output.toLowerCase();
  for (const term of expect.contains || []) {
    if (!lower.includes(term.toLowerCase())) failures.push("missing required: " + term);
  }
  for (const term of expect.notContains || []) {
    if (lower.includes(term.toLowerCase())) failures.push("forbidden term: " + term);
  }
  if (expect.regex) {
    try {
      if (!new RegExp(expect.regex, "i").test(output)) {
        failures.push("regex not matched: " + expect.regex);
      }
    } catch (error) {
      failures.push("invalid regex: " + error.message);
    }
  }
  return failures;
}

const results = [];
let failed = 0;
for (const task of pack.tasks) {
  const attempts = [];
  for (let attempt = 1; attempt <= options.repeat; attempt += 1) {
    const quotedPrompt = shellQuote(task.prompt);
    const command = options.command.includes("{prompt}")
      ? options.command.replaceAll("{prompt}", quotedPrompt)
      : options.command + " " + quotedPrompt;
    const started = Date.now();
    const result = spawnSync("/bin/sh", ["-c", command], {
      encoding: "utf8",
      timeout: options.timeoutSeconds * 1000,
      maxBuffer: 10 * 1024 * 1024,
    });
    const durationMs = Date.now() - started;
    const output = (result.stdout || "") + "\n" + (result.stderr || "");
    const failures = [];
    if (result.error) failures.push("runner error: " + result.error.message);
    if (result.signal) failures.push("terminated by signal " + result.signal);
    if (result.status !== 0 && !result.error && !result.signal) {
      failures.push("exit code " + result.status);
    }
    failures.push(...checkOutput(output, task.expect));
    attempts.push({
      attempt,
      pass: failures.length === 0,
      durationMs,
      failures,
      outputTail: output.trim().slice(-500),
    });
  }
  const pass = attempts.every((attempt) => attempt.pass);
  if (!pass) failed += 1;
  results.push({ id: task.id, pass, attempts });
  console.log("  " + (pass ? "PASS" : "FAIL") + " " + task.id);
  for (const attempt of attempts.filter((item) => !item.pass)) {
    console.log(
      "    attempt " + attempt.attempt + ": " + attempt.failures.join("; ") + " (" + attempt.durationMs + "ms)",
    );
  }
}

const summary = {
  schemaVersion: 1,
  target: pack.target,
  command: options.command,
  repeat: options.repeat,
  verdict: failed === 0 ? "verified" : "failed",
  passed: results.length - failed,
  failed,
  tasks: results,
};
if (options.report) {
  const reportPath = path.resolve(options.report);
  fs.mkdirSync(path.dirname(reportPath), { recursive: true });
  fs.writeFileSync(reportPath, JSON.stringify(summary, null, 2) + "\n");
  console.log("[evals] report: " + reportPath);
}
console.log(
  "[evals] " + summary.verdict + ": " + summary.passed + "/" + results.length + " task(s) passed",
);
process.exit(failed ? 1 : 0);
