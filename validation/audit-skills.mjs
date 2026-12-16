#!/usr/bin/env node
// Static conformance audit: does each skill's instruction text match the
// repository it will run in, and does the catalogue agree with itself?
//
// This is the deterministic half of isolated validation. It needs no model and
// no network. The behavioural half lives in run-scenario.mjs.
//
//   node validation/audit-skills.mjs [--plugin <dir>] [--consumer <dir>]
//                                    [--scope validation/scope.json]
//                                    [--strict] [--json]
//
// Exit code 1 on any error, or on a warning with --strict.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
let pluginRoot = path.resolve(here, "..");
let consumerRoot = path.join(pluginRoot, "validation", "mock-project");
let scopeFile = path.join(here, "scope.json");
let strict = false;
let asJson = false;
for (let i = 0; i < args.length; i += 1) {
  if (args[i] === "--plugin") pluginRoot = path.resolve(args[++i]);
  else if (args[i] === "--consumer") consumerRoot = path.resolve(args[++i]);
  else if (args[i] === "--scope") scopeFile = path.resolve(args[++i]);
  else if (args[i] === "--strict") strict = true;
  else if (args[i] === "--json") asJson = true;
  else if (args[i] === "--help" || args[i] === "-h") {
    console.log("Usage: node validation/audit-skills.mjs [--plugin <dir>] [--consumer <dir>] [--scope <file>] [--strict] [--json]");
    process.exit(0);
  }
}

const findings = [];
const add = (level, rule, skill, file, message) => findings.push({ level, rule, skill, file, message });

function walk(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else out.push(full);
  }
  return out;
}

function frontmatter(text) {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n/.exec(text);
  if (!match) return null;
  const flat = {};
  const metadata = {};
  let inMetadata = false;
  for (const line of match[1].split(/\r?\n/)) {
    const top = /^([a-z][a-z0-9-]*):\s*(.*)$/.exec(line);
    if (top) {
      inMetadata = top[1] === "metadata";
      if (!inMetadata) flat[top[1]] = top[2].trim();
      continue;
    }
    const nested = /^\s+([a-z][a-z0-9-]*):\s*(.*)$/.exec(line);
    if (nested && inMetadata) metadata[nested[1]] = nested[2].trim().replace(/^["']|["']$/g, "");
  }
  return { flat, metadata };
}

function localLinks(text) {
  const cleaned = text.replace(/```[\s\S]*?```/g, "").replace(/`[^`]*`/g, "");
  const targets = [];
  for (const match of cleaned.matchAll(/\[[^\]]*\]\(([^)]+)\)/g)) {
    const target = match[1].trim().split("#")[0].split("?")[0];
    if (!target || /^(https?:|mailto:|data:)/i.test(target)) continue;
    if (target.startsWith("/") || target.includes("<") || target.includes(">")) continue;
    targets.push(target);
  }
  return targets;
}

// Templates, assets and examples deliberately contain placeholder links
// ("[file path](link)"), so link and resource resolution do not apply there.
const isTemplate = (file) => /(^|[/\\])(assets|templates|examples)[/\\]/.test(file) || /template/i.test(path.basename(file));

// Terms that mean a generic skill has baked in one stack. The Go patterns are
// deliberately narrow so ordinary prose ("go to the backlog") does not match.
const stackPatterns = [
  /\bTauri\b/, /\bHono\b/, /\bRust\b/, /\bCargo\b/, /\bGolang\b/,
  /\bgo (?:test|build|mod|run|fmt|vet)\b/, /\b[\w-]+\.go\b/,
  /\bAstro\b/, /\bPreact\b/, /\bPlaywright\b/, /\bTypeScript\b/, /\bReact\b/,
  /\bVite\b/, /\bnpm\b/, /\bpnpm\b/, /\byarn\b/, /\bNode(?:\.js)?\b/,
  /\bsrc-tauri\b/, /\.mjs\b/, /\bSSE\b/, /\bSQLite\b/, /\bPostgres\b/,
  /\bOllama\b/, /\bPowerShell\b/, /\bTokio\b/, /\bserde\b/, /\bvitest\b/,
  /\beslint\b/, /\bprettier\b/, /\bSvelte\b/, /\bVue\b/, /\bDeno\b/,
  /\bBun\b/, /\bDocker\b/, /\bPython\b/, /\bpackage\.json\b/, /\bnode_modules\b/,
];

const manifest = JSON.parse(fs.readFileSync(path.join(pluginRoot, "skills-manifest.json"), "utf8"));
const scope = JSON.parse(fs.readFileSync(scopeFile, "utf8"));
const active = Object.entries(manifest.skills).filter(([, entry]) => entry.status === "active").map(([id]) => id).sort();
const retired = Object.fromEntries(
  Object.entries(manifest.skills).filter(([, entry]) => entry.status === "retired").map(([id, entry]) => [id, entry.redirect]),
);
const neutral = new Set(scope.stackNeutral || []);
const allow = new Set(scope.stackAllow || []);

const ownership = new Map();
const forbidden = new Map();

for (const id of active) {
  const dir = path.join(pluginRoot, "skills", id);
  const skillFile = path.join(dir, "SKILL.md");
  const skill = fs.readFileSync(skillFile, "utf8");
  const parsed = frontmatter(skill) || { flat: {}, metadata: {} };
  const requires = (parsed.metadata.requires || "").split(",").map((entry) => entry.trim()).filter(Boolean);
  const files = walk(dir).filter((file) => file.endsWith(".md"));
  const text = files.map((file) => fs.readFileSync(file, "utf8")).join("\n");
  const inScope = neutral.has(id);

  // 1. Declared host-repo dependencies must exist in the consumer layout.
  if (inScope) {
    for (const entry of requires) {
      if (!fs.existsSync(path.join(consumerRoot, entry))) {
        add("error", "requires", id, "SKILL.md", "requires \"" + entry + "\" is missing in the consumer repo");
      }
    }
  }

  // 2. Local links in every markdown file of the skill must resolve. Templates
  //    and examples are exempt: their links are placeholders by design.
  for (const file of files) {
    if (isTemplate(file)) continue;
    const relative = path.relative(dir, file).split(path.sep).join("/");
    for (const target of localLinks(fs.readFileSync(file, "utf8"))) {
      if (!fs.existsSync(path.resolve(path.dirname(file), target))) {
        add("error", "link", id, relative, "broken local link " + target);
      }
    }
  }

  // 3. Every reference or asset file must be pointed at from somewhere.
  for (const file of files.filter((candidate) => /(^|[/\\])(references|assets)[/\\]/.test(candidate))) {
    const relative = path.relative(dir, file).split(path.sep).join("/");
    if (allow.has(id + "/" + relative)) continue;
    const mentioned = files.some((candidate) =>
      candidate !== file && fs.readFileSync(candidate, "utf8").includes(path.basename(file)));
    if (!mentioned) add("warn", "orphan", id, relative, "file is never referenced by the skill");
  }

  // 4. Skill-to-skill references must not point at a retired id.
  for (const file of files) {
    const relative = path.relative(dir, file).split(path.sep).join("/");
    const seen = new Set();
    fs.readFileSync(file, "utf8").split(/\r?\n/).forEach((line, index) => {
      for (const match of line.matchAll(/`([a-z][a-z0-9-]+)`/g)) {
        const token = match[1];
        if (!retired[token] || seen.has(token)) continue;
        seen.add(token);
        add("error", "crossref", id, relative + ":" + (index + 1), "references retired skill `" + token + "` (redirect: " + retired[token] + ")");
      }
    });
  }

  // 5. Ownership: one owner per artifact, and no skill that owns a path also
  //    forbids editing it.
  if (inScope) {
    for (const sentence of text.split(/(?<=[.!?])\s+/)) {
      const paths = [...sentence.matchAll(/`((?:docs|src|test|scripts)\/[^`\s]+|CHANGELOG\.md|README\.md|\.env\.example)`/g)].map((match) => match[1]);
      if (!paths.length) continue;
      const owns = /\bowns?\b|\bowned by\b/i.test(sentence);
      const denies = /\b(?:never|do not|don't|must not)\s+(?:edit|write|modify|touch|renumber|close)\b/i.test(sentence);
      for (const target of paths) {
        if (owns) {
          if (!ownership.has(target)) ownership.set(target, new Set());
          ownership.get(target).add(id);
        }
        if (denies) {
          if (!forbidden.has(target)) forbidden.set(target, new Set());
          forbidden.get(target).add(id);
        }
      }
    }
  }

  // 6. Generic skills must not name one stack.
  if (inScope) {
    for (const file of files) {
      const relative = path.relative(dir, file).split(path.sep).join("/");
      if (allow.has(id + "/" + relative)) continue;
      fs.readFileSync(file, "utf8").split(/\r?\n/).forEach((line, index) => {
        for (const pattern of stackPatterns) {
          const match = pattern.exec(line);
          if (match) add("error", "stack", id, relative + ":" + (index + 1), "stack term \"" + match[0] + "\"");
        }
      });
    }
  }

  // 7. Document paths a skill promises must exist in a consumer repo, unless
  //    the path is a created artifact (placeholder) or a declared dependency.
  //    Multi-ecosystem lookup files are exempt: their paths are illustrative.
  if (inScope) {
    for (const file of files) {
      const relative = path.relative(dir, file).split(path.sep).join("/");
      if (allow.has(id + "/" + relative)) continue;
      for (const token of new Set([...fs.readFileSync(file, "utf8").matchAll(/`((?:docs|scripts|src|test)\/[^`\s]+)`/g)].map((match) => match[1]))) {
        if (/NN|<|\[|\*|\{|\}|\.\.\./.test(token)) continue;
        if (requires.includes(token)) continue;
        if (!fs.existsSync(path.join(consumerRoot, token))) {
          add("warn", "path", id, relative, "path \"" + token + "\" does not exist in the consumer repo");
        }
      }
    }
  }

  // 8. A shipped reference that is still a placeholder is a broken promise,
  //    not a document. Templates are exempt: their placeholders are the point.
  for (const file of files) {
    if (isTemplate(file)) continue;
    if (/This is a placeholder|Replace with actual|placeholder for detailed reference/i.test(fs.readFileSync(file, "utf8"))) {
      add("error", "placeholder", id, path.relative(dir, file).split(path.sep).join("/"), "shipped file is still a placeholder");
    }
  }

  // 10. Skill-local resource references must resolve inside the skill.
  const localDirs = ["references", "assets", "examples"];
  if (fs.existsSync(path.join(dir, "scripts"))) localDirs.push("scripts");
  for (const token of new Set([...text.matchAll(/`((?:references|assets|examples|scripts)\/[^`\s]+)`/g)].map((match) => match[1]))) {
    if (/NN|<|\[|\*|\{|\}|\.\.\./.test(token)) continue;
    if (!fs.existsSync(path.join(dir, token))) {
      add("error", "resource", id, "SKILL.md", "missing skill file \"" + token + "\"");
    }
  }
}

for (const [target, owners] of ownership) {
  if (owners.size > 1) add("error", "ownership", [...owners].join(","), "SKILL.md", "more than one skill owns " + target);
  for (const owner of owners) {
    if (forbidden.get(target)?.has(owner)) {
      add("error", "ownership", owner, "SKILL.md", "owns " + target + " and also forbids editing it");
    }
  }
}

const errors = findings.filter((finding) => finding.level === "error");
const warnings = findings.filter((finding) => finding.level === "warn");

if (asJson) {
  console.log(JSON.stringify({ plugin: pluginRoot, consumer: consumerRoot, active: active.length, findings }, null, 2));
} else {
  console.log("[audit] plugin:   " + pluginRoot);
  console.log("[audit] consumer: " + consumerRoot);
  console.log("[audit] skills:   " + active.length + " active, " + neutral.size + " stack-neutral");
  for (const finding of findings) {
    console.log(finding.level.padEnd(5) + " " + finding.rule.padEnd(10) + " " + finding.skill.padEnd(20) + " " + finding.file + " — " + finding.message);
  }
  console.log("[audit] " + errors.length + " error(s), " + warnings.length + " warning(s)");
}

process.exit(errors.length || (strict && warnings.length) ? 1 : 0);
