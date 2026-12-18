#!/usr/bin/env node
// Validate a UI check matrix and manual-observation section.
//
//   node check_ui_matrix.cjs --file references/example.md

"use strict";

const fs = require("node:fs");
const path = require("node:path");

const args = process.argv.slice(2);
let file = "";
for (let i = 0; i < args.length; i += 1) {
  if (args[i] === "--file") file = args[++i] || "";
  else if (args[i] === "--help" || args[i] === "-h") {
    console.log("Usage: node check_ui_matrix.cjs --file <markdown>");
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

const lines = fs.readFileSync(target, "utf8").replace(/\r\n/g, "\n").split("\n");
const sections = {};
for (let i = 0; i < lines.length; i += 1) {
  const match = /^##\s+(.+?)\s*$/.exec(lines[i]);
  if (!match) continue;
  const body = [];
  for (let j = i + 1; j < lines.length && !/^##\s+/.test(lines[j]); j += 1) body.push(lines[j]);
  sections[match[1]] = body;
}

function parseTable(sectionLines) {
  const rows = sectionLines.filter((line) => line.trim().startsWith("|"));
  if (rows.length < 2) return { headers: [], rows: [] };
  const split = (line) => line.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((cell) => cell.trim());
  return {
    headers: split(rows[0]),
    rows: rows.slice(2).map(split),
  };
}

const errors = [];
const matrix = parseTable(sections["Check matrix"] || []);
const expectedHeaders = ["Screen", "State", "Check", "Kind", "Where", "Evidence"];
if (JSON.stringify(matrix.headers) !== JSON.stringify(expectedHeaders)) {
  errors.push("Check matrix headers must be: " + expectedHeaders.join(" | "));
}
if (!matrix.rows.length) errors.push("Check matrix has no data rows");
const kinds = new Set(["component", "accessibility", "visual snapshot", "interaction", "manual"]);
const manualKeys = new Set();
for (const [index, row] of matrix.rows.entries()) {
  if (row.length !== expectedHeaders.length) {
    errors.push("matrix row " + (index + 1) + " must have " + expectedHeaders.length + " columns");
    continue;
  }
  const [screen, state, check, kind, where, evidence] = row;
  if (row.some((cell) => !cell)) errors.push("matrix row " + (index + 1) + " has an empty cell");
  if (!kinds.has(kind)) errors.push("matrix row " + (index + 1) + " has unknown kind: " + kind);
  if (kind === "manual") manualKeys.add(screen + "|" + state);
}

const observations = parseTable(sections["Manual observations"] || []);
const expectedObs = ["Screen", "State", "Target/OS", "Steps", "Observed", "Observer", "When"];
if (manualKeys.size) {
  if (JSON.stringify(observations.headers) !== JSON.stringify(expectedObs)) {
    errors.push("Manual observations headers must be: " + expectedObs.join(" | "));
  }
  const observedKeys = new Set();
  if (!observations.rows.length) errors.push("manual matrix rows need manual observations");
  for (const [index, row] of observations.rows.entries()) {
    if (row.length !== expectedObs.length || row.some((cell) => !cell)) {
      errors.push("manual observation row " + (index + 1) + " is incomplete");
      continue;
    }
    if (/^(n\/a|none|unknown|-)$/i.test(row[5])) errors.push("manual observation " + (index + 1) + " needs an observer");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(row[6])) errors.push("manual observation " + (index + 1) + " needs YYYY-MM-DD date");
    observedKeys.add(row[0] + "|" + row[1]);
  }
  for (const key of manualKeys) {
    if (!observedKeys.has(key)) errors.push("manual matrix row has no observation: " + key.replace("|", " / "));
  }
}

const report = (sections["Report"] || []).join("\n");
if (!report) errors.push("missing ## Report section");
for (const needle of [/Commands run/i, /Checks added/i, /Skipped checks/i, /Mismatches/i]) {
  if (!needle.test(report)) errors.push("Report missing line matching " + needle);
}

if (errors.length) {
  for (const error of errors) console.log("  FAIL " + error);
  console.error("\n[ui-verify] " + errors.length + " matrix error(s)");
  process.exit(1);
}
console.log("[ui-verify] ok: " + matrix.rows.length + " matrix row(s), " + observations.rows.length + " manual observation(s)");
