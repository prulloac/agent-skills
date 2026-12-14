import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { readJson } from "./lib/skills.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
let pack = "all";
let target = "";
let dryRun = false;
for (let i = 0; i < args.length; i += 1) {
  if (args[i] === "--pack") pack = args[++i];
  else if (args[i] === "--target") target = args[++i];
  else if (args[i] === "--dry-run") dryRun = true;
  else if (args[i] === "--help" || args[i] === "-h") {
    console.log("Usage: node scripts/sync-skills.mjs --target <skills-dir> [--pack core|navi|weave|all] [--dry-run]");
    process.exit(0);
  }
}
if (!target) {
  console.error("--target is required (for example .opencode/skills or .agents/skills)");
  process.exit(1);
}
const manifest = readJson(path.join(root, "skills-manifest.json"));
const selected = Object.entries(manifest.skills).filter(([, entry]) =>
  entry.status === "active" && (pack === "all" || entry.pack === pack)
);
if (!selected.length) {
  console.error("no active skills matched pack " + pack);
  process.exit(1);
}
for (const [id] of selected) {
  const from = path.join(root, "skills", id);
  const to = path.join(path.resolve(target), id);
  if (dryRun) {
    console.log("would copy " + path.relative(root, from) + " -> " + to);
    continue;
  }
  fs.mkdirSync(to, { recursive: true });
  fs.cpSync(from, to, { recursive: true });
  console.log("copied " + id);
}
console.log((dryRun ? "dry-run: " : "") + selected.length + " skill(s), pack " + pack);
