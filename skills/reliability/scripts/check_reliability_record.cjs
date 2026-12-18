#!/usr/bin/env node
// Validate a reliability review record and its bounded fault-injection plan.
//
//   node check_reliability_record.cjs --file references/example.md

"use strict";

const fs = require("node:fs");
const path = require("node:path");

const args = process.argv.slice(2);
let file = "";
for (let i = 0; i < args.length; i += 1) {
  if (args[i] === "--file") file = args[++i] || "";
  else if (args[i] === "--help" || args[i] === "-h") {
    console.log("Usage: node check_reliability_record.cjs --file <markdown>");
    process.exit(0);
  } else {
    console.error("Unknown option: " + args[i]);
    process.exit(2);
  }
}
if (!file) {
  console.error("--file is required");
  process.exit(2);
}
const target = path.resolve(file);
if (!fs.existsSync(target)) {
  console.error("Record not found: " + target);
  process.exit(2);
}

const text = fs.readFileSync(target, "utf8").replace(/\r\n/g, "\n");
const lines = text.split("\n");
const errors = [];
if (!/^# Reliability review \d{3}: \S.+$/m.test(text)) errors.push("missing numbered '# Reliability review NNN: <summary>' title");

const sections = {};
for (let i = 0; i < lines.length; i += 1) {
  const match = /^##\s+(.+?)\s*$/.exec(lines[i]);
  if (!match) continue;
  const body = [];
  for (let j = i + 1; j < lines.length && !/^##\s+/.test(lines[j]); j += 1) body.push(lines[j]);
  sections[match[1]] = body.join("\n").trim();
}
const required = ["Status", "Scope and dependencies", "Failure modes", "Resilience controls", "Data and recovery", "Verification and operations", "Residual risk and open questions"];
for (const section of required) {
  if (!(section in sections)) errors.push("missing section: ## " + section);
  else if (!sections[section]) errors.push("empty section: ## " + section);
}
const statusText = (sections["Status"] || "").split("\n")[0].trim();
const status = statusText.split(/\s+[—-]\s+/)[0].trim();
if (!["Draft", "Reviewed", "Verified", "Blocked", "Superseded"].includes(status)) {
  errors.push("Status must start with Draft, Reviewed, Verified, Blocked, or Superseded");
}
if (/<[^>]+>/.test(sections["Status"] || "")) errors.push("Status still contains an unfilled placeholder");

function parseTable(body) {
  const rows = (body || "").split("\n").filter((line) => line.trim().startsWith("|"));
  if (rows.length < 2) return { headers: [], rows: [] };
  const split = (line) => line.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((cell) => cell.trim());
  return { headers: split(rows[0]), rows: rows.slice(2).map(split) };
}
const failureModes = parseTable(sections["Failure modes"]);
const expectedHeaders = ["Failure / dependency", "Impact / blast radius", "Detection signal", "Mitigation / fallback", "Owner"];
if (JSON.stringify(failureModes.headers) !== JSON.stringify(expectedHeaders)) {
  errors.push("Failure modes headers must be: " + expectedHeaders.join(" | "));
}
if (!failureModes.rows.length) errors.push("Failure modes table needs at least one row");
for (const [index, row] of failureModes.rows.entries()) {
  if (row.length !== expectedHeaders.length || row.some((cell) => !cell)) {
    errors.push("Failure modes row " + (index + 1) + " is incomplete");
  }
}

const controls = (sections["Resilience controls"] || "").toLowerCase();
for (const pattern of [
  [/timeout|deadline/, "timeout/deadline"],
  [/retr/, "retry policy"],
  [/backoff/, "backoff"],
  [/jitter/, "jitter"],
  [/circuit breaker/, "circuit breaker"],
  [/idempotenc|dedup/, "idempotency/dedupe"],
  [/rate limit|backpressure|queue bound/, "rate limit/backpressure"],
  [/degrad|offline/, "degraded/offline behavior"],
  [/shutdown|drain/, "graceful shutdown/drain"],
  [/restart|recovery/, "restart/crash recovery"],
]) {
  if (!pattern[0].test(controls)) errors.push("Resilience controls missing " + pattern[1]);
}

const verification = sections["Verification and operations"] || "";
for (const [pattern, label] of [
  [/fault[- ]injection/i, "fault-injection"],
  [/bounded|time[- ]cap/i, "bounded/time-capped"],
  [/isolat/i, "isolated"],
  [/approv/i, "explicit approval"],
  [/teardown/i, "teardown"],
]) {
  if (!pattern.test(verification)) errors.push("Verification and operations missing " + label);
}
if (status === "Verified" && !/(evidence|pass|record|link|docs\/)/i.test(verification)) {
  errors.push("Verified status needs recorded recovery/fault evidence");
}
if (status === "Verified" && /<[^>]+>/.test(verification)) {
  errors.push("Verified status has unfilled verification placeholder");
}

if (errors.length) {
  for (const error of errors) console.log("  FAIL " + error);
  console.error("\n[reliability] " + errors.length + " record error(s)");
  process.exit(1);
}
console.log("[reliability] ok: reliability record " + status + " validated (" + failureModes.rows.length + " failure mode(s))");
