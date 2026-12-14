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
const retiredEntries = Object.entries(manifest.skills).filter(([, entry]) => entry.status === "retired");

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
}
for (const [id, entry] of activeEntries) {
  if (!fs.existsSync(path.join(root, "skills", id, "SKILL.md"))) fail("manifest active entry has no skill directory: " + id);
  if (!entry.sourceCommit) fail("manifest active entry " + id + ": missing sourceCommit");
}
for (const [id, entry] of retiredEntries) {
  if (!entry.redirect) fail("manifest retired entry " + id + ": missing redirect");
  else if (!manifest.skills[entry.redirect] || manifest.skills[entry.redirect].status !== "active") {
    fail("manifest retired entry " + id + ": redirect target is not active: " + entry.redirect);
  }
  const archive = path.join(root, "archive", entry.source, id);
  if (!fs.existsSync(path.join(archive, "SKILL.md"))) fail("archive entry missing SKILL.md: archive/" + entry.source + "/" + id);
  if (!fs.existsSync(path.join(archive, "RETIRED.md"))) fail("archive entry missing RETIRED.md: archive/" + entry.source + "/" + id);
  if (fs.existsSync(path.join(root, "skills", id))) fail("retired skill still exists in skills/: " + id);
}
const redirects = manifest.redirects || {};
for (const [from, to] of Object.entries(redirects)) {
  if (!retiredEntries.some(([id]) => id === from)) fail("redirects." + from + " has no retired manifest entry");
  if (!manifest.skills[to] || manifest.skills[to].status !== "active") fail("redirects." + from + " points at a non-active skill: " + to);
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
console.log("[skills] ok: " + ids.length + " active, " + retiredEntries.length + " retired, manifest + README table consistent");
