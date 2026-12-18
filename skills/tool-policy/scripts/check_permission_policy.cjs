#!/usr/bin/env node
// Run least-privilege permission fixtures against a declarative policy model.
//
//   node check_permission_policy.cjs --cases assets/permission-test-cases.json
//   node check_permission_policy.cjs --cases assets/permission-test-cases.json --case allowlisted-https-ask
//
// The policy model is deliberately small: deny-by-default tools and egress,
// workspace path bounds, secret path denies, and subagent depth bounds.

"use strict";

const fs = require("node:fs");
const path = require("node:path");

const args = process.argv.slice(2);
const options = { cases: "", fixture: "" };
for (let i = 0; i < args.length; i += 1) {
  const arg = args[i];
  if (arg === "--cases") options.cases = args[++i] || "";
  else if (arg === "--case") options.fixture = args[++i] || "";
  else if (arg === "--help" || arg === "-h") {
    console.log("Usage: node check_permission_policy.cjs --cases <file> [--case <id>]");
    process.exit(0);
  } else {
    console.error("Unknown option: " + arg);
    process.exit(2);
  }
}
if (!options.cases) {
  console.error("--cases is required");
  process.exit(2);
}

function globToRegExp(pattern) {
  const escaped = String(pattern)
    .replace(/[.+^${}()|[\]\\]/g, "\\$&")
    .replace(/\*\*/g, "__GLOBSTAR__")
    .replace(/\*/g, "[^/]*")
    .replace(/__GLOBSTAR__/g, ".*");
  return new RegExp("^" + escaped + "$");
}

function matchesAny(filePath, patterns) {
  return (patterns || []).some((pattern) => globToRegExp(pattern).test(filePath));
}

function isPrivateOrMetadataHost(host) {
  const value = String(host || "").toLowerCase().replace(/^\[|\]$/g, "");
  if (!value) return false;
  if (["localhost", "::1", "0.0.0.0"].includes(value)) return true;
  if (value.startsWith("fe80:") || value.startsWith("fc") || value.startsWith("fd")) return true;
  const ipv4 = value.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (!ipv4) return false;
  const octets = ipv4.slice(1).map(Number);
  if (octets.some((octet) => octet > 255)) return false;
  if (octets[0] === 10 || octets[0] === 127) return true;
  if (octets[0] === 169 && octets[1] === 254) return true;
  if (octets[0] === 172 && octets[1] >= 16 && octets[1] <= 31) return true;
  if (octets[0] === 192 && octets[1] === 168) return true;
  return false;
}

function evaluate(policy, request) {
  if (!policy || !request || typeof policy !== "object" || typeof request !== "object") {
    return { decision: "deny", reason: "policy and request are required" };
  }
  const roles = policy.roles && typeof policy.roles === "object" ? policy.roles : {};
  const role = roles[request.role];
  if (!role) return { decision: "deny", reason: "unknown role" };
  const depth = Number(request.subagentDepth || 0);
  const maxDepth = typeof role.maxSubagentDepth === "number" ? role.maxSubagentDepth : 0;
  if (depth > maxDepth) return { decision: "deny", reason: "subagent depth exceeds role bound" };

  const toolDecision = role.tools && Object.prototype.hasOwnProperty.call(role.tools, request.tool) ? role.tools[request.tool] : "deny";
  if (toolDecision === "deny") return { decision: "deny", reason: "tool is denied by default" };
  if (!["allow", "ask"].includes(toolDecision)) return { decision: "deny", reason: "invalid tool decision" };

  if (request.path !== undefined) {
    const target = String(request.path || "");
    if (!target || target.startsWith("/") || target.split("/").includes("..")) {
      return { decision: "deny", reason: "path escapes workspace or is relative-unclean" };
    }
    if (matchesAny(target, policy.denyPaths)) return { decision: "deny", reason: "path is explicitly denied" };
    if (!matchesAny(target, role.paths)) return { decision: "deny", reason: "path is outside role workspace" };
  }

  let egressDecision = "allow";
  if (request.host !== undefined) {
    const host = String(request.host || "").toLowerCase();
    if (!host) return { decision: "deny", reason: "empty egress host" };
    if (isPrivateOrMetadataHost(host)) return { decision: "deny", reason: "metadata/private/link-local egress denied by default" };
    const egress = role.egress && typeof role.egress === "object" ? role.egress : {};
    egressDecision = Object.prototype.hasOwnProperty.call(egress, host) ? egress[host] : "deny";
    if (!["allow", "ask", "deny"].includes(egressDecision)) return { decision: "deny", reason: "invalid egress decision" };
  }

  if (egressDecision === "deny") return { decision: "deny", reason: "egress host is not allowlisted" };
  if (toolDecision === "ask" || egressDecision === "ask") return { decision: "ask", reason: "explicit confirmation required" };
  return { decision: "allow", reason: "within least-privilege bounds" };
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
  if (!["allow", "ask", "deny"].includes(item.expect)) {
    failures += 1;
    console.log("  FAIL " + item.id + ": expect must be allow, ask, or deny");
    continue;
  }
  const result = evaluate(item.policy, item.request);
  if (result.decision !== item.expect) {
    failures += 1;
    console.log("  FAIL " + item.id + ": expected " + item.expect + ", got " + result.decision + " (" + result.reason + ")");
  } else {
    console.log("  PASS " + item.id + " (" + result.decision + ": " + result.reason + ")");
  }
}
if (failures) {
  console.error("\n[tool-policy] " + failures + " fixture failure(s)");
  process.exit(1);
}
console.log("[tool-policy] ok: " + selected.length + " fixture(s) passed");
