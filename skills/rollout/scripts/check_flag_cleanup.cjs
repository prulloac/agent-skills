#!/usr/bin/env node
// Audit feature-flag rows in rollout records for owner, kill switch, expiry
// criteria, and a cleanup handoff. Reports overdue flags as errors.
//
//   node check_flag_cleanup.cjs --file references/example.md --today 2026-12-18
//   node check_flag_cleanup.cjs --dir docs/rollouts --today 2026-12-18

"use strict";

const fs = require("node:fs");
const path = require("node:path");

const args = process.argv.slice(2);
const options = { file: "", dir: "", today: new Date().toISOString().slice(0, 10) };
for (let i = 0; i < args.length; i += 1) {
  const arg = args[i];
  if (arg === "--file") options.file = args[++i] || "";
  else if (arg === "--dir") options.dir = args[++i] || "";
  else if (arg === "--today") options.today = args[++i] || "";
  else if (arg === "--help" || arg === "-h") {
    console.log("Usage: node check_flag_cleanup.cjs (--file <record.md> | --dir <docs/rollouts>) [--today YYYY-MM-DD]");
    process.exit(0);
  } else {
    console.error("Unknown option: " + arg);
    process.exit(2);
  }
}
if (!options.file && !options.dir) {
  console.error("--file or --dir is required");
  process.exit(2);
}
if (!/^\d{4}-\d{2}-\d{2}$/.test(options.today)) {
  console.error("--today must be YYYY-MM-DD");
  process.exit(2);
}

const files = [];
if (options.file) files.push(path.resolve(options.file));
else {
  const dir = path.resolve(options.dir);
  if (!fs.existsSync(dir)) {
    console.error("Directory not found: " + dir);
    process.exit(2);
  }
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.isFile() && entry.name.endsWith(".md")) files.push(path.join(dir, entry.name));
  }
}

const errors = [];
let flagsChecked = 0;
for (const file of files) {
  if (!fs.existsSync(file)) {
    errors.push("file not found: " + file);
    continue;
  }
  const text = fs.readFileSync(file, "utf8").replace(/\r\n/g, "\n");
  const lines = text.split("\n");
  let table = null;
  for (let i = 0; i < lines.length; i += 1) {
    if (/^##\s+Feature flags\s*$/.test(lines[i])) {
      table = [];
      for (let j = i + 1; j < lines.length && !/^##\s+/.test(lines[j]); j += 1) {
        if (lines[j].trim().startsWith("|")) table.push(lines[j]);
      }
      break;
    }
  }
  if (!table) continue;
  if (table.length < 2) {
    errors.push(path.basename(file) + ": Feature flags table has no rows");
    continue;
  }
  const split = (line) => line.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((cell) => cell.trim());
  const headers = split(table[0]);
  const expected = ["Flag", "Owner", "Purpose / cohort", "Kill switch", "Expiry / cleanup criteria", "Cleanup backlog link"];
  if (JSON.stringify(headers) !== JSON.stringify(expected)) {
    errors.push(path.basename(file) + ": feature flag headers must be: " + expected.join(" | "));
    continue;
  }
  for (const [index, line] of table.slice(2).entries()) {
    const row = split(line);
    flagsChecked += 1;
    const label = path.basename(file) + " flag row " + (index + 1);
    if (row.length !== expected.length || row.some((cell) => !cell)) {
      errors.push(label + " has an empty required cell");
      continue;
    }
    const [name, owner, purpose, killSwitch, expiry, cleanup] = row;
    if (/^(none|n\/a|-)$/i.test(killSwitch)) errors.push(label + " (" + name + ") has no kill switch");
    if (/^(none|n\/a|-|unknown)$/i.test(owner)) errors.push(label + " (" + name + ") has no owner");
    if (!/(ITEM-\d+|docs\/debt|docs\/BACKLOG|backlog)/i.test(cleanup)) {
      errors.push(label + " (" + name + ") lacks a cleanup backlog/debt link");
    }
    const dateMatch = /\b(\d{4}-\d{2}-\d{2})\b/.exec(expiry);
    if (dateMatch) {
      if (dateMatch[1] < options.today) {
        errors.push(label + " (" + name + ") passed expiry " + dateMatch[1] + " and still needs cleanup");
      }
    } else if (!/(remove|cleanup|retire|delete|after)/i.test(expiry)) {
      errors.push(label + " (" + name + ") has no expiry date or cleanup criterion");
    }
    if (!purpose) errors.push(label + " (" + name + ") has no purpose/cohort");
  }
}

if (errors.length) {
  for (const error of errors) console.log("  FAIL " + error);
  console.error("\n[rollout] " + errors.length + " flag cleanup error(s)");
  process.exit(1);
}
console.log("[rollout] ok: " + flagsChecked + " feature flag(s) checked across " + files.length + " file(s)");
