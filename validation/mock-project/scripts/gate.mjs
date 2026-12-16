#!/usr/bin/env node
// One deterministic entry point per gate this mock repository documents in
// AGENTS.md. Every check is offline and uses Node built-ins only.
//
//   node scripts/gate.mjs <gate>
//
// Gates: test typecheck docs deps env security quality verify release
//        diagnostics mutate

import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const gate = process.argv[2];

let failed = false;
const ok = (message) => console.log("ok   " + message);
const fail = (message) => {
  failed = true;
  console.log("FAIL " + message);
};
const warn = (message) => console.log("warn " + message);

function walk(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else out.push(full);
  }
  return out;
}
const filesIn = (dir) => walk(path.join(root, dir));

// Pass explicit files: older Node 22 minors do not accept a directory argument
// for --test, and a glob would depend on the shell.
const testFiles = () => (fs.existsSync(path.join(root, "test")) ? fs.readdirSync(path.join(root, "test")) : [])
  .filter((file) => file.endsWith(".test.mjs"))
  .map((file) => path.join("test", file))
  .sort();

function node(args, cwd = root, stdio = "pipe") {
  return spawnSync(process.execPath, args, { cwd, stdio, encoding: "utf8" });
}

function readJson(file) {
  return JSON.parse(fs.readFileSync(path.join(root, file), "utf8"));
}

const gates = {
  test() {
    const files = testFiles();
    if (!files.length) {
      fail("no *.test.mjs files under test/");
      return;
    }
    const result = node(["--test", ...files], root, "inherit");
    if (result.status !== 0) fail("node --test exited " + result.status);
    else ok("test suite (" + files.length + " file(s))");
  },

  typecheck() {
    const sources = [...filesIn("src"), ...filesIn("scripts")].filter((file) => file.endsWith(".mjs"));
    for (const file of sources) {
      const result = node(["--check", file]);
      if (result.status !== 0) fail("syntax: " + path.relative(root, file));
    }
    if (!failed) ok(sources.length + " file(s) parse");
  },

  docs() {
    const required = [
      "README.md", "CHANGELOG.md", "AGENTS.md", ".env.example",
      "docs/BACKLOG.md", "docs/specs/README.md", "docs/decisions/README.md",
      "docs/bugs/README.md", "docs/verification/README.md",
    ];
    for (const file of required) {
      if (!fs.existsSync(path.join(root, file))) fail("missing doc: " + file);
    }
    if (!failed) ok(required.length + " document(s) present");
  },

  deps() {
    const manifest = readJson("package.json");
    const prod = Object.keys(manifest.dependencies || {});
    const dev = Object.keys(manifest.devDependencies || {});
    for (const name of prod.filter((entry) => dev.includes(entry))) {
      fail("dependency listed twice: " + name);
    }
    for (const [name, range] of [...Object.entries(manifest.dependencies || {}), ...Object.entries(manifest.devDependencies || {})]) {
      if (range === "*" || range === "latest") fail("unpinned range: " + name + "@" + range);
    }
    if (!/^\d+\.\d+\.\d+$/.test(manifest.version)) fail("version is not semver: " + manifest.version);
    if (!failed) ok("manifest consistent");
  },

  env() {
    const example = path.join(root, ".env.example");
    if (!fs.existsSync(example)) {
      fail(".env.example is missing");
      return;
    }
    const documented = new Set(
      fs.readFileSync(example, "utf8").split(/\r?\n/)
        .map((line) => /^#?\s*([A-Z][A-Z0-9_]*)=/.exec(line))
        .filter(Boolean)
        .map((match) => match[1]),
    );
    const used = new Set();
    for (const file of filesIn("src")) {
      const text = fs.readFileSync(file, "utf8");
      for (const match of text.matchAll(/process\.env\.([A-Z][A-Z0-9_]*)/g)) used.add(match[1]);
    }
    for (const name of used) if (!documented.has(name)) fail("undocumented env var: " + name);
    for (const name of documented) if (!used.has(name)) warn("documented but unread: " + name);
    if (!failed) ok(used.size + " env var(s) documented");
  },

  security() {
    const ignore = path.join(root, ".gitignore");
    if (!fs.existsSync(ignore) || !/^\.env$/m.test(fs.readFileSync(ignore, "utf8"))) {
      fail(".gitignore does not cover .env");
    }
    const secret = /(api[_-]?key|secret|token|password)\s*[:=]\s*["'][^"']{12,}["']/i;
    for (const file of [...filesIn("src"), ...filesIn("scripts")]) {
      if (file.endsWith("gate.mjs")) continue;
      if (secret.test(fs.readFileSync(file, "utf8"))) fail("possible hardcoded secret: " + path.relative(root, file));
    }
    if (!failed) ok("no secret exposure found");
  },

  quality() {
    for (const file of filesIn("src")) {
      const lines = fs.readFileSync(file, "utf8").split(/\r?\n/).length;
      if (lines > 200) fail("over the 200-line budget: " + path.relative(root, file) + " (" + lines + ")");
      if (/\bconsole\.log\(/.test(fs.readFileSync(file, "utf8"))) fail("debug log left in source: " + path.relative(root, file));
    }
    if (!failed) ok("source stays within budget");
  },

  verify() {
    const order = ["test", "typecheck", "docs", "deps", "env", "security", "quality"];
    let clean = true;
    for (const name of order) {
      const result = spawnSync(process.execPath, ["scripts/gate.mjs", name], { cwd: root, stdio: "inherit" });
      if (result.status !== 0) clean = false;
    }
    const dir = path.join(root, "docs/verification");
    fs.mkdirSync(dir, { recursive: true });
    const index = fs.readdirSync(dir).filter((file) => /^\d\d-/.test(file)).length + 1;
    const stamp = new Date().toISOString().replace(/[:.]/g, "-");
    const file = path.join(dir, String(index).padStart(2, "0") + "-" + stamp + ".md");
    fs.writeFileSync(file, [
      "# Verification " + String(index).padStart(2, "0"),
      "",
      "- Command: `npm run verify`",
      "- Result: " + (clean ? "pass" : "fail"),
      "- Node: " + process.version,
      "- Platform: " + os.platform() + " " + os.release(),
      "- Gates: " + order.join(", "),
      "",
    ].join("\n"));
    if (!clean) {
      fail("one or more gates failed");
      return;
    }
    ok("wrote " + path.relative(root, file));
  },

  release() {
    const manifest = readJson("package.json");
    const changelog = fs.readFileSync(path.join(root, "CHANGELOG.md"), "utf8");
    if (!/^\d+\.\d+\.\d+$/.test(manifest.version)) fail("version is not semver: " + manifest.version);
    if (!changelog.includes("## [" + manifest.version + "]")) fail("CHANGELOG has no section for " + manifest.version);
    if (!changelog.includes("## [Unreleased]")) warn("CHANGELOG has no Unreleased section");
    if (!failed) ok("version " + manifest.version + " is documented");
  },

  diagnostics() {
    console.log("== mock-project diagnostics ==");
    console.log("- version: " + readJson("package.json").version);
    console.log("- node: " + process.version);
    console.log("- platform: " + os.platform() + " " + os.release() + " " + os.arch());
    console.log("- git: " + (fs.existsSync(path.join(root, ".git")) ? "repository present" : "not a git checkout"));
    const example = path.join(root, ".env.example");
    const names = fs.existsSync(example)
      ? fs.readFileSync(example, "utf8").split(/\r?\n/).map((line) => /^#?\s*([A-Z][A-Z0-9_]*)=/.exec(line)).filter(Boolean).map((match) => match[1])
      : [];
    console.log("- env: " + (names.length ? names.map((name) => name + "=<redacted>").join(", ") : "none documented"));
  },

  mutate() {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "mock-mutate-"));
    try {
      for (const entry of ["package.json", "src", "test"]) {
        fs.cpSync(path.join(root, entry), path.join(tmp, entry), { recursive: true });
      }
      const target = path.join(tmp, "src/greet.mjs");
      const original = fs.readFileSync(target, "utf8");
      const mutated = original.replace("if (!trimmed)", "if (trimmed)");
      if (mutated === original) {
        fail("mutation point not found in src/greet.mjs");
        return;
      }
      fs.writeFileSync(target, mutated);
      const result = node(["--test", ...testFiles()], tmp);
      if (result.status === 0) fail("mutant survived: the suite did not notice the inverted guard");
      else ok("mutant killed: the suite failed as expected");
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  },
};

if (!gate || !gates[gate]) {
  console.error("Usage: node scripts/gate.mjs <" + Object.keys(gates).join("|") + ">");
  process.exit(2);
}

gates[gate]();
process.exit(failed ? 1 : 0);
