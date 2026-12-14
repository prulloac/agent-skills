import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { readJson, renderSkillsTable } from "./lib/skills.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const check = process.argv.includes("--check");
const file = path.join(root, "README.md");
const begin = "<!-- BEGIN SKILLS -->";
const end = "<!-- END SKILLS -->";
const table = renderSkillsTable(root);
const text = fs.readFileSync(file, "utf8");
const start = text.indexOf(begin);
const stop = text.indexOf(end);
if (start === -1 || stop === -1 || stop < start) {
  console.error("README.md is missing " + begin + " / " + end);
  process.exit(1);
}
const actual = text.slice(start + begin.length, stop).trim();
if (check) {
  if (actual !== table.trim()) {
    console.error("[readme] generated skills table is stale; run `npm run readme:render`");
    process.exit(1);
  }
  console.log("[readme] ok: generated skills table is current");
} else {
  const next = text.slice(0, start + begin.length) + "\n\n" + table + "\n\n" + text.slice(stop);
  fs.writeFileSync(file, next.replace(/\r\n/g, "\n"), "utf8");
  const manifest = readJson(path.join(root, "skills-manifest.json"));
  const count = Object.values(manifest.skills).filter((entry) => entry.status === "active").length;
  console.log("[readme] rendered " + count + " skills");
}
