#!/usr/bin/env node
// Validate a quality report against the compact shared report shape.
//
//   node check_quality_report.cjs --file references/report-example.md

"use strict";

const fs = require("node:fs");
const path = require("node:path");

const args = process.argv.slice(2);
let file = "";
for (let i = 0; i < args.length; i += 1) {
  if (args[i] === "--file") file = args[++i] || "";
  else if (args[i] === "--help" || args[i] === "-h") {
    console.log("Usage: node check_quality_report.cjs --file <markdown-or-text>");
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
  console.error("Report not found: " + target);
  process.exit(2);
}

const lines = fs
  .readFileSync(target, "utf8")
  .replace(/\r\n/g, "\n")
  .split("\n")
  .map((line) => line.trim())
  .filter((line) => line && !line.startsWith("```"));

const errors = [];
const verdictLine = lines.find((line) => /^quality:\s+/.test(line));
if (!verdictLine) errors.push("missing 'quality: <fixed|backlogged|clean>' verdict line");
else {
  const verdict = verdictLine.replace(/^quality:\s+/, "").split(/\s+/)[0];
  if (!["fixed", "backlogged", "clean"].includes(verdict)) {
    errors.push("verdict must be fixed, backlogged, or clean");
  }
}

const findingLines = lines.filter((line) => /^finding\s+/.test(line));
for (const line of findingLines) {
  const gate = line.replace(/^finding\s+/, "").split(/\s+/)[0];
  if (!["FAIL", "warn", "info", "blocked"].includes(gate)) {
    errors.push("finding gate must be FAIL, warn, info, or blocked: " + line);
  }
  const parts = line.split(/\s+—\s+/);
  if (parts.length < 4) {
    errors.push("finding needs evidence, owner, and fix separated by em dashes: " + line);
  } else {
    if (!/owner\s+\S+/.test(parts[2])) errors.push("finding missing owner field: " + line);
    if (!/fix\s+\S+/.test(parts[3])) errors.push("finding missing fix field: " + line);
  }
}
if (!lines.some((line) => /^gate\s+\S+/.test(line))) errors.push("missing 'gate' line");
if (!lines.some((line) => /^tests\s+\S+/.test(line))) errors.push("missing 'tests' line");
if (!lines.some((line) => /^red\s+\S+/.test(line))) errors.push("missing 'red' line (or 'red not seen red')");
if (!lines.some((line) => /^skipped:\s+\S+/.test(line))) errors.push("missing 'skipped:' line with risk");

if (errors.length) {
  for (const error of errors) console.log("  FAIL " + error);
  console.error("\n[quality] " + errors.length + " report error(s)");
  process.exit(1);
}
console.log("[quality] ok: report shape validated (" + findingLines.length + " finding(s))");
