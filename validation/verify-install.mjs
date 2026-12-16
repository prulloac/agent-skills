#!/usr/bin/env node
// Verify an installed skills directory against the plugin manifest.
//
// Used by the validation image at build time and on every start, and usable by
// hand against any consumer directory:
//
//   node validation/verify-install.mjs --skills .opencode/skills --manifest skills-manifest.json
//
// Checks only what an install can break: every active skill is present with a
// valid `SKILL.md`, nothing retired was copied, and no stray directory exists.

import fs from "node:fs";
import path from "node:path";

const args = process.argv.slice(2);
let skillsDir = "";
let manifestFile = "";
for (let i = 0; i < args.length; i += 1) {
  if (args[i] === "--skills") skillsDir = args[++i];
  else if (args[i] === "--manifest") manifestFile = args[++i];
  else if (args[i] === "--help" || args[i] === "-h") {
    console.log("Usage: node validation/verify-install.mjs --skills <dir> --manifest <skills-manifest.json>");
    process.exit(0);
  }
}
if (!skillsDir || !manifestFile) {
  console.error("[install] --skills and --manifest are required");
  process.exit(2);
}

const problems = [];
const fail = (message) => problems.push(message);

if (!fs.existsSync(skillsDir) || !fs.statSync(skillsDir).isDirectory()) {
  console.error("[install] skills directory is missing: " + skillsDir);
  process.exit(1);
}

const manifest = JSON.parse(fs.readFileSync(manifestFile, "utf8"));
const entries = Object.entries(manifest.skills);
const active = entries.filter(([, entry]) => entry.status === "active").map(([id]) => id);
const retired = entries.filter(([, entry]) => entry.status === "retired").map(([id]) => id);

const installed = fs.readdirSync(skillsDir, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name)
  .sort();

for (const id of active) {
  if (!installed.includes(id)) fail("missing installed skill: " + id);
}
for (const id of installed) {
  if (!active.includes(id)) {
    fail(retired.includes(id) ? "retired skill was installed: " + id : "unexpected directory: " + id);
  }
}

function frontmatter(text) {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n/.exec(text);
  if (!match) return null;
  const fields = {};
  for (const line of match[1].split(/\r?\n/)) {
    const field = /^([a-z][a-z0-9-]*):\s*(.*)$/.exec(line);
    if (field) fields[field[1]] = field[2];
  }
  return fields;
}

for (const id of installed.filter((entry) => active.includes(entry))) {
  const file = path.join(skillsDir, id, "SKILL.md");
  if (!fs.existsSync(file)) {
    fail("missing SKILL.md: " + id);
    continue;
  }
  const text = fs.readFileSync(file, "utf8");
  const fields = frontmatter(text);
  if (!fields) {
    fail("no frontmatter: " + id);
    continue;
  }
  if (fields.name !== id) fail("frontmatter name is not the directory name: " + id + " -> " + fields.name);
  if (!fields.description || !fields.description.trim()) fail("empty description: " + id);
  if (!text.includes("# ")) fail("no body heading: " + id);
}

if (problems.length) {
  for (const problem of problems) console.error("[install] FAIL " + problem);
  console.error("[install] " + problems.length + " problem(s) in " + skillsDir);
  process.exit(1);
}

console.log("[install] ok: " + installed.length + " skill(s) installed in " + skillsDir);
