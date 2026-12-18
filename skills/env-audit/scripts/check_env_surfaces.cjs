#!/usr/bin/env node
// Validate an env example/gitignore pair and optionally an audit report.
//
//   node check_env_surfaces.cjs --template .env.example --gitignore .gitignore
//   node check_env_surfaces.cjs --template .env.example --gitignore .gitignore \
//     --report references/example.md

"use strict";

const fs = require("node:fs");
const path = require("node:path");

const args = process.argv.slice(2);
const options = { template: "", gitignore: "", report: "" };
for (let i = 0; i < args.length; i += 1) {
  const arg = args[i];
  if (arg === "--template") options.template = args[++i] || "";
  else if (arg === "--gitignore") options.gitignore = args[++i] || "";
  else if (arg === "--report") options.report = args[++i] || "";
  else if (arg === "--help" || arg === "-h") {
    console.log("Usage: node check_env_surfaces.cjs --template <file> --gitignore <file> [--report <md>]");
    process.exit(0);
  } else {
    console.error("Unknown option: " + arg);
    process.exit(2);
  }
}
if (!options.template || !options.gitignore) {
  console.error("--template and --gitignore are required");
  process.exit(2);
}

const errors = [];
const templatePath = path.resolve(options.template);
const gitignorePath = path.resolve(options.gitignore);
if (!fs.existsSync(templatePath)) errors.push("env template not found: " + options.template);
if (!fs.existsSync(gitignorePath)) errors.push("gitignore not found: " + options.gitignore);

let documented = [];
if (fs.existsSync(templatePath)) {
  const seen = new Set();
  const lines = fs.readFileSync(templatePath, "utf8").replace(/\r\n/g, "\n").split("\n");
  for (const [index, line] of lines.entries()) {
    const active = /^\s*([A-Za-z_][A-Za-z0-9_]*)=(.*)$/.exec(line);
    const commented = /^\s*#\s*([A-Za-z_][A-Za-z0-9_]*)=/.exec(line);
    const match = active || commented;
    if (!match) continue;
    const name = match[1];
    const value = active ? active[2].trim() : "";
    if (!/^[A-Z][A-Z0-9_]*$/.test(name)) errors.push("template line " + (index + 1) + ": variable name should be uppercase: " + name);
    if (seen.has(name)) errors.push("duplicate variable in template: " + name);
    seen.add(name);
    documented.push(name);
    if (/(?:TOKEN|SECRET|PASSWORD|KEY|CREDENTIAL)/i.test(name) && value && !/^<.*>$/.test(value)) {
      errors.push("secret-like variable has a literal value in template: " + name);
    }
  }
  if (!documented.length) errors.push("env template documents no variables");
}

if (fs.existsSync(gitignorePath)) {
  const patterns = fs
    .readFileSync(gitignorePath, "utf8")
    .replace(/\r\n/g, "\n")
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith("#"));
  const coversEnv = patterns.some((pattern) =>
    [".env", "/.env", ".env*", ".env.*", "*.env", "**/.env", "**/.env.*"].includes(pattern),
  );
  if (!coversEnv) errors.push(".gitignore does not cover .env");
}

if (options.report) {
  const reportPath = path.resolve(options.report);
  if (!fs.existsSync(reportPath)) errors.push("report not found: " + options.report);
  else {
    const report = fs.readFileSync(reportPath, "utf8");
    for (const [label, needle] of [
      ["documented/set/read/exposure columns", /Documented[\s\S]*Set in example[\s\S]*Read by[\s\S]*Exposure/i],
      ["shared gate field", /\b(FAIL|warn|info)\b/],
      ["owner/next skill field", /Owner\/next skill/i],
      ["skipped risk field", /Skipped risk/i],
      ["redaction note", /redaction/i],
    ]) {
      if (!needle.test(report)) errors.push("report missing " + label);
    }
  }
}

if (errors.length) {
  for (const error of errors) console.log("  FAIL " + error);
  console.error("\n[env-audit] " + errors.length + " surface error(s)");
  process.exit(1);
}
console.log("[env-audit] ok: " + documented.length + " documented variable(s); gitignore covers .env" + (options.report ? "; report shape validated" : ""));
