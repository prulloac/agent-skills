import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseFrontmatter, readJson, renderSkillsTable, skillDirs } from "./lib/skills.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const errors = [];
const fail = (message) => errors.push(message);

const manifest = readJson(path.join(root, "skills-manifest.json"));
const ids = skillDirs(root);
const activeEntries = Object.entries(manifest.skills).filter(([, entry]) => entry.status === "active");

if (ids.length !== activeEntries.length) {
  fail("manifest has " + activeEntries.length + " active entries but skills/ has " + ids.length + " skills");
}
for (const id of ids) {
  const entry = manifest.skills[id];
  if (!entry) {
    fail("skills/" + id + ": missing manifest entry");
    continue;
  }
  if (entry.status !== "active") fail("skills/" + id + ": manifest status is " + entry.status);
  const parsed = parseFrontmatter(fs.readFileSync(path.join(root, "skills", id, "SKILL.md"), "utf8"));
  if (parsed.error) {
    fail("skills/" + id + ": " + parsed.error);
    continue;
  }
  const meta = parsed.frontmatter.metadata || {};
  for (const key of ["source", "pack", "version"]) {
    if (entry[key] !== undefined && meta[key] !== undefined && entry[key] !== meta[key]) {
      fail("skills/" + id + ": manifest " + key + " (" + entry[key] + ") differs from frontmatter (" + meta[key] + ")");
    }
  }
  const frontmatterRequires = String(meta.requires || "")
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean);
  const manifestRequires = Array.isArray(entry.requires) ? entry.requires.map((value) => String(value).trim()).filter(Boolean) : [];
  if (entry.requires !== undefined && !Array.isArray(entry.requires)) {
    fail("skills/" + id + ": manifest requires must be an array");
  } else if (JSON.stringify(frontmatterRequires) !== JSON.stringify(manifestRequires)) {
    fail("skills/" + id + ": manifest requires (" + manifestRequires.join(", ") + ") differs from frontmatter metadata.requires (" + frontmatterRequires.join(", ") + ")");
  }
}
for (const [id, entry] of activeEntries) {
  if (!fs.existsSync(path.join(root, "skills", id, "SKILL.md"))) fail("manifest active entry has no skill directory: " + id);
  if (!entry.sourceCommit) fail("manifest active entry " + id + ": missing sourceCommit");
}

const readme = fs.readFileSync(path.join(root, "README.md"), "utf8");
const begin = "<!-- BEGIN SKILLS -->";
const end = "<!-- END SKILLS -->";
const start = readme.indexOf(begin);
const stop = readme.indexOf(end);
if (start === -1 || stop === -1 || stop < start) {
  fail("README.md is missing the generated skills table markers");
} else {
  const actual = readme.slice(start + begin.length, stop).trim();
  const expected = renderSkillsTable(root).trim();
  if (actual !== expected) fail("README.md skills table is stale; run `npm run readme:render`");
}

for (const message of errors) console.log("  FAIL " + message);
if (errors.length) {
  console.error("\n[skills] " + errors.length + " error(s)");
  process.exit(1);
}
console.log("[skills] ok: " + ids.length + " active, manifest + README table consistent");
