#!/usr/bin/env node
// Evaluate MCP server trust fixtures or a real server inventory.
//
//   node check_trust_fixtures.cjs --cases assets/negative-test-cases.json
//   node check_trust_fixtures.cjs --fixture pinned-read-only-approved --cases assets/negative-test-cases.json
//   node check_trust_fixtures.cjs --server server-inventory.json [--today YYYY-MM-DD] [--json]

"use strict";

const fs = require("node:fs");
const path = require("node:path");

const REQUIRED_NEGATIVE_TESTS = [
  "tool-description-injection",
  "result-injection",
  "unauthorized-scope",
  "destructive-confirmation",
  "ssrf",
  "path-traversal",
  "oversized-output",
  "revocation",
];
const BROAD_SCOPE = /(?:^|[:*])(?:write|delete|admin|destructive)|\*/i;

const args = process.argv.slice(2);
const options = { cases: "", server: "", fixture: "", today: new Date().toISOString().slice(0, 10), json: false };

for (let i = 0; i < args.length; i += 1) {
  const arg = args[i];
  if (arg === "--cases") options.cases = args[++i] || "";
  else if (arg === "--server") options.server = args[++i] || "";
  else if (arg === "--fixture") options.fixture = args[++i] || "";
  else if (arg === "--today") options.today = args[++i] || "";
  else if (arg === "--json") options.json = true;
  else if (arg === "--help" || arg === "-h") {
    console.log("Usage: node check_trust_fixtures.cjs --cases <file> [--fixture <id>]");
    console.log("       node check_trust_fixtures.cjs --server <file> [--today YYYY-MM-DD] [--json]");
    process.exit(0);
  } else {
    console.error("Unknown option: " + arg);
    process.exit(2);
  }
}

function evaluateServer(server, today) {
  const findings = [];
  const add = (gate, rule, message) => findings.push({ gate, rule, message });
  if (!server || typeof server !== "object") {
    add("FAIL", "provenance", "server inventory must be an object");
    return { status: "blocked", findings };
  }
  if (String(server.publisher || "").toLowerCase() === "unknown" || !server.publisher) {
    add("FAIL", "provenance", "publisher is unknown or missing");
  }
  if (server.pinned !== true) {
    add("FAIL", "provenance", "server version or package digest is not pinned");
  }
  if (server.transport !== "https") {
    add("FAIL", "transport", "non-HTTPS transport requires explicit review and is blocked by default");
  }
  if (!server.auth || server.auth === "none") {
    add("FAIL", "auth", "auth flow and token/credential ownership are unspecified");
  }

  const scopes = Array.isArray(server.scopes) ? server.scopes : [];
  if (!scopes.length) add("FAIL", "scope", "at least one least-privilege scope must be recorded");
  const broad = scopes.filter((scope) => BROAD_SCOPE.test(String(scope)));
  if (broad.length) {
    const risk = server.acceptedRisk || {};
    const validRisk =
      risk.status === "approved" &&
      typeof risk.approver === "string" &&
      risk.approver.trim() &&
      typeof risk.ref === "string" &&
      risk.ref.trim() &&
      /^\d{4}-\d{2}-\d{2}$/.test(String(risk.expiry || "")) &&
      String(risk.expiry) >= today &&
      Array.isArray(risk.scope) &&
      broad.every((scope) => risk.scope.includes(scope));
    if (validRisk) {
      add("warn", "accepted-risk", "broad scope accepted with approval " + risk.ref + " until " + risk.expiry);
    } else {
      add("FAIL", "scope", "broad scopes require an accepted-risk record with approver/ref/expiry: " + broad.join(", "));
    }
  }

  const tools = Array.isArray(server.tools) ? server.tools : [];
  if (!tools.length) add("FAIL", "inventory", "tool inventory is empty");
  for (const tool of tools) {
    if (!tool || typeof tool.name !== "string" || !tool.name.trim()) {
      add("FAIL", "inventory", "tool entry is missing its name");
      continue;
    }
    if (!["read", "write", "destructive"].includes(tool.access)) {
      add("FAIL", "inventory", tool.name + " has unknown access classification");
    }
    if (["write", "destructive"].includes(tool.access) && tool.requiresApproval !== true) {
      add("FAIL", "tool-risk", tool.name + " is " + tool.access + " without explicit approval gating");
    }
    if (tool.untrustedResult === true && tool.redactsOutput !== true) {
      add("FAIL", "untrusted-result", tool.name + " returns untrusted content without output redaction");
    }
    if (tool.rateLimit !== true) {
      add("FAIL", "rate-limit", tool.name + " has no documented rate or volume bound");
    }
  }

  const tests = new Set(Array.isArray(server.negativeTests) ? server.negativeTests : []);
  const missing = REQUIRED_NEGATIVE_TESTS.filter((name) => !tests.has(name));
  if (missing.length) {
    add("FAIL", "negative-tests", "missing negative-test evidence: " + missing.join(", "));
  }

  return { status: findings.some((finding) => finding.gate === "FAIL") ? "blocked" : "approved", findings };
}

if (options.server) {
  const serverPath = path.resolve(options.server);
  let server;
  try {
    server = JSON.parse(fs.readFileSync(serverPath, "utf8"));
  } catch (error) {
    console.error("Unable to read server inventory: " + error.message);
    process.exit(2);
  }
  const result = evaluateServer(server, options.today);
  if (options.json) console.log(JSON.stringify(result, null, 2));
  else {
    for (const finding of result.findings) console.log("  " + finding.gate + " [" + finding.rule + "] " + finding.message);
    console.log("[mcp-trust] " + result.status + ": " + result.findings.length + " finding(s)");
  }
  process.exit(result.status === "approved" ? 0 : 1);
}

if (!options.cases) {
  console.error("--cases or --server is required");
  process.exit(2);
}

let pack;
try {
  pack = JSON.parse(fs.readFileSync(path.resolve(options.cases), "utf8"));
} catch (error) {
  console.error("Unable to read fixture pack: " + error.message);
  process.exit(2);
}
if (!Array.isArray(pack.cases) || !pack.cases.length) {
  console.error("Fixture pack must contain a non-empty cases array");
  process.exit(1);
}
const selected = options.fixture ? pack.cases.filter((item) => item.id === options.fixture) : pack.cases;
if (!selected.length) {
  console.error("No matching fixture: " + options.fixture);
  process.exit(2);
}

let failures = 0;
const seen = new Set();
for (const item of pack.cases) {
  if (seen.has(item.id)) {
    console.log("  FAIL duplicate fixture id " + item.id);
    failures += 1;
  }
  seen.add(item.id);
}
for (const item of selected) {
  const today = item.today || options.today;
  const result = evaluateServer(item.server, today);
  const expected = item.expect || {};
  const problems = [];
  if (expected.status && result.status !== expected.status) {
    problems.push("expected status " + expected.status + ", got " + result.status);
  }
  for (const rule of expected.rules || []) {
    if (!result.findings.some((finding) => finding.rule === rule)) {
      problems.push("missing expected finding rule " + rule);
    }
  }
  if (expected.status === "approved" && result.findings.some((finding) => finding.gate === "FAIL")) {
    problems.push("approved fixture has blocking findings");
  }
  if (problems.length) {
    failures += 1;
    console.log("  FAIL " + item.id + ": " + problems.join("; "));
  } else {
    console.log("  PASS " + item.id + " (" + result.status + ")");
  }
}
if (failures) {
  console.error("\n[mcp-trust] " + failures + " fixture failure(s)");
  process.exit(1);
}
console.log("[mcp-trust] ok: " + selected.length + " fixture(s) passed");
