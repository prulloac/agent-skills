#!/usr/bin/env node
// Validate a skill-authoring lifecycle record against the required contract.
//
//   node check_lifecycle_record.cjs --record references/example.md
//   node check_lifecycle_record.cjs --record docs/skill-authoring/003-add-skill.md
//
// Checks title/ID shape, allowed status, required sections, and terminal
// evidence placeholders so a lifecycle plan is reviewable before release.

"use strict";

const fs = require("node:fs");
const path = require("node:path");

const args = process.argv.slice(2);
const options = { record: "" };
for (let i = 0; i < args.length; i += 1) {
  const arg = args[i];
  if (arg === "--record") options.record = args[++i] || "";
  else if (arg === "--help" || arg === "-h") {
    console.log("Usage: node check_lifecycle_record.cjs --record <markdown-file>");
    process.exit(0);
  } else {
    console.error("Unknown option: " + arg);
    process.exit(2);
  }
}
if (!options.record) {
  console.error("--record is required");
  process.exit(2);
}

const file = path.resolve(options.record);
if (!fs.existsSync(file)) {
  console.error("Record not found: " + file);
  process.exit(2);
}
const text = fs.readFileSync(file, "utf8").replace(/\r\n/g, "\n");
const errors = [];

if (!/^# Skill authoring record \d{3}: \S.+$/m.test(text)) {
  errors.push("missing numbered title '# Skill authoring record NNN: <summary>'");
}

const sections = {};
const lines = text.split("\n");
for (let i = 0; i < lines.length; i += 1) {
  const match = /^##\s+(.+?)\s*$/.exec(lines[i]);
  if (!match) continue;
  const title = match[1];
  const body = [];
  for (let j = i + 1; j < lines.length && !/^##\s+/.test(lines[j]); j += 1) body.push(lines[j]);
  sections[title] = body.join("\n").trim();
}

const requiredSections = [
  "Status",
  "Scope and ownership",
  "Trigger and artifact contract",
  "Structure and budget",
  "Validation and eval evidence",
  "Release / deprecation",
];
for (const section of requiredSections) {
  if (!(section in sections)) errors.push("missing section: ## " + section);
  else if (!sections[section]) errors.push("empty section: ## " + section);
}

const statusText = (sections["Status"] || "").split("\n")[0].trim();
const status = statusText.split(/\s+[—-]\s+/)[0].trim();
const allowedStatus = ["Draft", "Reviewed", "Complete", "Published", "Deprecated", "Retired", "Blocked", "Superseded"];
if (!allowedStatus.includes(status)) {
  errors.push("Status must start with one of: " + allowedStatus.join(", "));
}
if (/<[^>]+>/.test(sections["Status"] || "")) {
  errors.push("Status still contains an unfilled placeholder");
}

function hasPlaceholderOnly(value) {
  const stripped = String(value || "")
    .replace(/<[^>]+>/g, "")
    .replace(/[\s.,;:()[\]`*_—–-]/g, "");
  return stripped.length === 0;
}

const terminal = ["Reviewed", "Complete", "Published", "Deprecated", "Retired", "Superseded"];
if (terminal.includes(status)) {
  for (const section of ["Validation and eval evidence", "Release / deprecation"]) {
    if (hasPlaceholderOnly(sections[section])) errors.push("terminal status " + status + " needs filled " + section);
  }
  const evidence = sections["Validation and eval evidence"] || "";
  if (!/(evidence|command|validate|validation|scenario|eval|pass)/i.test(evidence)) {
    errors.push("terminal status needs validation/eval evidence details");
  }
  if (status === "Retired" || status === "Deprecated") {
    const release = sections["Release / deprecation"] || "";
    if (!/(successor|migration|remove|removal|update|consumer)/i.test(release)) {
      errors.push(status + " needs successor/migration/removal detail");
    }
  }
}

if (errors.length) {
  for (const error of errors) console.log("  FAIL " + error);
  console.error("\n[skill-authoring] " + errors.length + " record error(s)");
  process.exit(1);
}
console.log("[skill-authoring] ok: lifecycle record " + status + " validated");
