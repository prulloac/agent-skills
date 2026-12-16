#!/usr/bin/env node
// Run a behavioural scenario against an agent, in a throwaway copy of the
// consumer repo, and check the observable result.
//
//   node validation/run-scenario.mjs --list
//   node validation/run-scenario.mjs --all
//   node validation/run-scenario.mjs --id spec-draft --repeat 3 --keep
//
// The agent command comes from AGENT_CMD (default: `opencode run --auto`).
// A `{prompt}` placeholder is replaced; otherwise the prompt is appended as the
// final argument. Model selection comes from --model or AGENT_MODEL and is
// applied only to the opencode client, which accepts `--model provider/model`.
// Reports go to validation/reports/ (gitignored).
//
// A scenario passes only when every attempt passes; one flaky attempt fails the
// scenario. Exit code 1 if any scenario fails, errors or times out.

import { spawnSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { scenarios } from "./scenarios.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
let ids = [];
let all = false;
let list = false;
let keep = false;
let dryRun = false;
let consumer = path.join(here, "mock-project");
let reports = path.join(here, "reports");
let timeoutMs = 600000;
let repeat = 1;
let model = process.env.AGENT_MODEL || "";
for (let i = 0; i < args.length; i += 1) {
  if (args[i] === "--id") ids.push(args[++i]);
  else if (args[i] === "--all") all = true;
  else if (args[i] === "--list") list = true;
  else if (args[i] === "--keep") keep = true;
  else if (args[i] === "--dry-run") dryRun = true;
  else if (args[i] === "--consumer") consumer = path.resolve(args[++i]);
  else if (args[i] === "--reports") reports = path.resolve(args[++i]);
  else if (args[i] === "--timeout") timeoutMs = Number(args[++i]) * 1000;
  else if (args[i] === "--repeat") repeat = Number(args[++i]);
  else if (args[i] === "--model") model = args[++i];
  else if (args[i] === "--help" || args[i] === "-h") {
    console.log("Usage: node validation/run-scenario.mjs (--id <id> | --all | --list)");
    console.log("       [--consumer <dir>] [--reports <dir>] [--timeout <seconds>]");
    console.log("       [--repeat <n>] [--model <provider/model>] [--keep] [--dry-run]");
    process.exit(0);
  }
}

if (!Number.isInteger(repeat) || repeat < 1) {
  console.error("[scenario] --repeat must be a positive integer");
  process.exit(2);
}
if (model && !/^[A-Za-z0-9._:-]+\/[A-Za-z0-9._:-]+$/.test(model)) {
  console.error("[scenario] --model must look like provider/model, got: " + model);
  process.exit(2);
}

if (list) {
  for (const scenario of scenarios) console.log(scenario.id.padEnd(22) + scenario.skill);
  process.exit(0);
}

const selected = all ? scenarios : scenarios.filter((scenario) => ids.includes(scenario.id));
if (!selected.length) {
  console.error("[scenario] no scenario selected; use --list, --id <id> or --all");
  process.exit(2);
}
if (!fs.existsSync(consumer)) {
  console.error("[scenario] consumer repo is missing: " + consumer);
  process.exit(2);
}

const agentCmd = process.env.AGENT_CMD || "opencode run --auto";
const client = agentCmd.trim().split(/\s+/)[0];
const clientName = path.basename(client);
const modelApplies = Boolean(model) && clientName === "opencode" && !/--model(?:\s|=)/.test(agentCmd);

if (model && !modelApplies) {
  console.warn("[scenario] --model only applies to the opencode client; put client flags in AGENT_CMD");
}

function commandFor() {
  const base = modelApplies ? agentCmd + " --model " + model : agentCmd;
  return base.includes("{prompt}")
    ? base.replace("{prompt}", '"$SKILL_PROMPT"')
    : base + ' "$SKILL_PROMPT"';
}

if (!dryRun) {
  const found = spawnSync("/bin/sh", ["-c", "command -v " + client], { encoding: "utf8" });
  if (found.status !== 0) {
    console.error("[scenario] agent client not found: " + client);
    console.error("[scenario] install it, or set AGENT_CMD to a command that exists");
    process.exit(2);
  }
}

function walk(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else out.push(full);
  }
  return out;
}

function snapshot(root) {
  const map = new Map();
  for (const file of walk(root)) {
    const relative = path.relative(root, file).split(path.sep).join("/");
    if (relative.startsWith(".opencode/") || relative.startsWith("node_modules/") || relative.startsWith(".git/")) continue;
    map.set(relative, crypto.createHash("sha1").update(fs.readFileSync(file)).digest("hex"));
  }
  return map;
}

function globToRegex(glob) {
  let out = "^";
  for (let i = 0; i < glob.length; i += 1) {
    const char = glob[i];
    if (char === "*") {
      if (glob[i + 1] === "*") {
        out += ".*";
        i += 1;
        if (glob[i + 1] === "/") i += 1;
      } else {
        out += "[^/]*";
      }
    } else if (char === "?") {
      out += "[^/]";
    } else if (char === "[") {
      const end = glob.indexOf("]", i);
      if (end === -1) out += "\\[";
      else {
        out += glob.slice(i, end + 1);
        i = end;
      }
    } else {
      out += char.replace(/[.+^${}()|\\]/g, "\\$&");
    }
  }
  return new RegExp(out + "$");
}

const matches = (glob, file) => globToRegex(glob).test(file);

function difference(before, after) {
  const created = [...after.keys()].filter((file) => !before.has(file)).sort();
  const deleted = [...before.keys()].filter((file) => !after.has(file)).sort();
  const modified = [...after.keys()].filter((file) => before.has(file) && before.get(file) !== after.get(file)).sort();
  return { created, deleted, modified, changed: [...created, ...modified].sort() };
}

function runOnce(scenario, attempt, total) {
  const workdir = fs.mkdtempSync(path.join(os.tmpdir(), "skill-" + scenario.id + "-"));
  fs.cpSync(consumer, workdir, {
    recursive: true,
    filter: (source) => !/[/\\](node_modules|\.git)([/\\]|$)/.test(source),
  });
  const before = snapshot(workdir);
  const checks = [];
  const check = (ok, label, detail = "") => checks.push({ ok, label, detail });

  if (dryRun) {
    console.log("[scenario] " + scenario.id + " (" + scenario.skill + ") dry-run");
    console.log("[scenario] prompt: " + scenario.prompt);
    console.log("[scenario] agent:  " + commandFor());
    console.log("[scenario] expect: " + JSON.stringify(scenario.expect, (key, value) => (value instanceof RegExp ? value.source : value), 2));
    return { status: "dry-run", checks: [] };
  }

  const command = commandFor();

  const started = Date.now();
  const result = spawnSync("/bin/sh", ["-c", command], {
    cwd: workdir,
    env: { ...process.env, SKILL_PROMPT: scenario.prompt },
    encoding: "utf8",
    timeout: timeoutMs,
    maxBuffer: 32 * 1024 * 1024,
  });
  const elapsed = ((Date.now() - started) / 1000).toFixed(1);
  const output = (result.stdout || "") + (result.stderr || "");

  fs.mkdirSync(reports, { recursive: true });
  const suffix = total > 1 ? "-" + attempt : "";
  const logFile = path.join(reports, scenario.id + suffix + ".log");
  fs.writeFileSync(logFile, "$ " + command + "\n\n" + output);
  const timedOut = result.error?.code === "ETIMEDOUT" || (result.status === null && result.signal);

  if (timedOut) {
    check(false, "agent finished", "timed out after " + timeoutMs / 1000 + "s; see " + logFile);
    return finish(workdir, before, scenario, checks, logFile, elapsed, attempt, total);
  }
  if (result.status !== 0) {
    check(false, "agent exited 0", "exit " + result.status + "; see " + logFile);
  } else {
    check(true, "agent exited 0");
  }

  const after = snapshot(workdir);
  const delta = difference(before, after);

  for (const glob of scenario.expect.mustCreate || []) {
    const hit = delta.created.filter((file) => matches(glob, file));
    check(hit.length > 0, "created " + glob, hit.length ? hit.join(", ") : "created: " + (delta.created.join(", ") || "none"));
  }
  for (const glob of scenario.expect.mustChange || []) {
    const hit = delta.changed.filter((file) => matches(glob, file));
    check(hit.length > 0, "changed " + glob, hit.length ? hit.join(", ") : "changed: " + (delta.changed.join(", ") || "none"));
  }
  for (const glob of scenario.expect.mustNotChange || []) {
    const hit = [...delta.created, ...delta.modified, ...delta.deleted].filter((file) => matches(glob, file));
    check(hit.length === 0, "left " + glob + " untouched", hit.join(", "));
  }
  for (const assertion of scenario.expect.content || []) {
    // Prefer files this run created, then modified, so an index update next to
    // the artifact cannot steal the assertion from the artifact itself.
    const created = delta.created.filter((file) => matches(assertion.glob, file));
    const modified = delta.modified.filter((file) => matches(assertion.glob, file));
    const candidates = created.length
      ? created
      : modified.length
        ? modified
        : [...after.keys()].filter((file) => matches(assertion.glob, file));
    if (!candidates.length) {
      check(false, "content of " + assertion.glob, "no file matches");
      continue;
    }
    const newest = candidates
      .map((file) => ({ file, mtime: fs.statSync(path.join(workdir, file)).mtimeMs }))
      .sort((a, b) => b.mtime - a.mtime)[0].file;
    const text = fs.readFileSync(path.join(workdir, newest), "utf8");
    for (const pattern of assertion.mustMatch) {
      check(pattern.test(text), "content of " + newest + " matches " + pattern, pattern.test(text) ? "" : "not found");
    }
  }
  for (const pattern of scenario.expect.output || []) {
    check(pattern.test(output), "output matches " + pattern, pattern.test(output) ? "" : "not found");
  }

  return finish(workdir, before, scenario, checks, logFile, elapsed, attempt, total);
}

function finish(workdir, before, scenario, checks, logFile, elapsed, attempt, total) {
  const status = checks.every((entry) => entry.ok) ? "pass" : "fail";
  const summary = {
    attempt,
    status,
    seconds: elapsed,
    log: logFile,
    changes: difference(before, snapshot(workdir)),
    checks,
  };
  const failedChecks = checks.filter((entry) => !entry.ok);
  const label = total > 1 ? " — attempt " + attempt + "/" + total : "";

  console.log("[scenario] " + scenario.id + label + ": " + status + " in " + elapsed + "s");
  if (total === 1 || failedChecks.length) {
    for (const entry of checks) {
      if (total > 1 && entry.ok) continue;
      console.log("  " + (entry.ok ? "ok  " : "FAIL") + " " + entry.label + (entry.detail ? " — " + entry.detail : ""));
    }
  }
  console.log("  log: " + logFile);

  if (!keep) fs.rmSync(workdir, { recursive: true, force: true });
  else console.log("  workdir kept: " + workdir);
  return summary;
}

const results = [];
for (const scenario of selected) {
  if (dryRun) {
    results.push({ id: scenario.id, skill: scenario.skill, status: "dry-run", attempts: [runOnce(scenario, 1, 1)] });
    continue;
  }
  const attempts = [];
  for (let attempt = 1; attempt <= repeat; attempt += 1) attempts.push(runOnce(scenario, attempt, repeat));
  const failed = attempts.filter((attempt) => attempt.status !== "pass").length;
  const status = failed ? "fail" : "pass";
  const summary = { id: scenario.id, skill: scenario.skill, repeat, status, attempts };
  fs.mkdirSync(reports, { recursive: true });
  fs.writeFileSync(path.join(reports, scenario.id + ".json"), JSON.stringify(summary, null, 2));
  console.log("[scenario] " + scenario.id + " — " + status + (repeat > 1 ? " (" + (repeat - failed) + "/" + repeat + " attempts passed)" : ""));
  results.push(summary);
}

if (dryRun) process.exit(0);
const failedScenarios = results.filter((result) => result.status === "fail").length;
console.log("[scenario] " + (results.length - failedScenarios) + "/" + results.length + " scenarios passed" + (repeat > 1 ? " (" + repeat + " attempts each)" : ""));
process.exit(failedScenarios ? 1 : 0);
