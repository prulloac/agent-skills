#!/usr/bin/env node
// Validate a cross-client capability/smoke matrix.
//
//   node check_portability_matrix.cjs --matrix assets/smoke-matrix.example.json \
//     --today 2026-12-18 --consumer validation/mock-project

"use strict";

const fs = require("node:fs");
const path = require("node:path");

const args = process.argv.slice(2);
const options = { matrix: "", today: new Date().toISOString().slice(0, 10), consumer: "", maxAgeDays: 180 };
for (let i = 0; i < args.length; i += 1) {
  const arg = args[i];
  if (arg === "--matrix") options.matrix = args[++i] || "";
  else if (arg === "--today") options.today = args[++i] || "";
  else if (arg === "--consumer") options.consumer = args[++i] || "";
  else if (arg === "--max-age-days") options.maxAgeDays = Number(args[++i]);
  else if (arg === "--help" || arg === "-h") {
    console.log("Usage: node check_portability_matrix.cjs --matrix <file> [--today YYYY-MM-DD] [--consumer <dir>]");
    process.exit(0);
  } else {
    console.error("Unknown option: " + arg);
    process.exit(2);
  }
}
if (!options.matrix) {
  console.error("--matrix is required");
  process.exit(2);
}
if (!/^\d{4}-\d{2}-\d{2}$/.test(options.today)) {
  console.error("--today must be YYYY-MM-DD");
  process.exit(2);
}
if (!Number.isFinite(options.maxAgeDays) || options.maxAgeDays <= 0) {
  console.error("--max-age-days must be positive");
  process.exit(2);
}

let pack;
try {
  pack = JSON.parse(fs.readFileSync(path.resolve(options.matrix), "utf8"));
} catch (error) {
  console.error("Unable to read matrix: " + error.message);
  process.exit(2);
}

const errors = [];
if (pack.schemaVersion !== 1) errors.push("schemaVersion must be 1");
if (typeof pack.matrix !== "string" || !pack.matrix.trim()) errors.push("matrix description is required");
if (!Array.isArray(pack.clients) || !pack.clients.length) errors.push("clients must be a non-empty array");

const requiredSmokeFull = ["skillLoad", "triggerInvocation", "toolPermission", "approvalPrompt", "deniedWrite"];
const requiredSmokeDegraded = ["skillLoad", "approvalPrompt", "deniedWrite"];
const todayMs = Date.parse(options.today + "T00:00:00Z");

for (const [index, client] of (Array.isArray(pack.clients) ? pack.clients : []).entries()) {
  const where = "clients[" + index + "]";
  if (!client || typeof client !== "object") {
    errors.push(where + " must be an object");
    continue;
  }
  const label = (client.id || where) + "@" + (client.version || "?");
  for (const field of ["id", "version", "owner", "evidence"]) {
    if (typeof client[field] !== "string" || !client[field].trim()) errors.push(label + ": " + field + " is required");
  }
  if (!["full", "degraded", "unsupported"].includes(client.support)) {
    errors.push(label + ": support must be full, degraded, or unsupported");
  }
  if (!client.capabilities || typeof client.capabilities !== "object") {
    errors.push(label + ": capabilities object is required");
  }
  const preservation = client.permissionPreservation || {};
  if (preservation.ask !== "ask" || preservation.deny !== "deny") {
    errors.push(label + ": ask/deny permissions must never be downgraded to allow");
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(client.lastTested || ""))) {
    errors.push(label + ": lastTested must be YYYY-MM-DD");
  } else if (Math.abs(todayMs - Date.parse(client.lastTested + "T00:00:00Z")) > options.maxAgeDays * 86400000) {
    errors.push(label + ": lastTested is older or newer than " + options.maxAgeDays + " days");
  }
  if (client.support === "degraded" && (!Array.isArray(client.degradedNotes) || !client.degradedNotes.length)) {
    errors.push(label + ": degraded support needs explicit degradedNotes/fallbacks");
  }
  const smoke = client.smoke && typeof client.smoke === "object" ? client.smoke : {};
  if (client.support === "full") {
    for (const key of requiredSmokeFull) {
      if (smoke[key] !== "pass") errors.push(label + ": full support requires smoke." + key + " = pass");
    }
    for (const capability of ["questionTool", "worktrees"]) {
      if (client.capabilities?.[capability] !== true) {
        errors.push(label + ": full support requires capability " + capability + " = true (or label degraded)");
      }
    }
  }
  if (client.support === "degraded") {
    for (const key of requiredSmokeDegraded) {
      if (smoke[key] !== "pass") errors.push(label + ": degraded support requires smoke." + key + " = pass");
    }
  }
  if (client.support !== "unsupported" && options.consumer) {
    const evidencePath = path.resolve(options.consumer, client.evidence);
    if (!fs.existsSync(evidencePath)) errors.push(label + ": evidence path does not exist in consumer: " + client.evidence);
  }
}

if (errors.length) {
  for (const error of errors) console.log("  FAIL " + error);
  console.error("\n[portability] " + errors.length + " matrix error(s)");
  process.exit(1);
}
console.log("[portability] ok: " + pack.clients.length + " client(s) validated");
