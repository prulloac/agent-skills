import fs from "node:fs";
import path from "node:path";

export const PLUGIN_SCHEMA = "https://agent-plugins.org/schemas/1.0.0/plugin.schema.json";
export const MCP_SCHEMA = "https://agent-plugins.org/schemas/1.0.0/mcp.schema.json";
export const PACK_ORDER = ["core", "navi", "weave"];

export function readJson(file) {
  return JSON.parse(fs.readFileSync(file, "utf8"));
}

export function listDirs(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();
}

export function skillDirs(root) {
  const skillsDir = path.join(root, "skills");
  return listDirs(skillsDir).filter((id) => fs.existsSync(path.join(skillsDir, id, "SKILL.md")));
}

export function parseFrontmatter(text) {
  const normalized = text.replace(/\r\n/g, "\n").replace(/^\uFEFF/, "");
  const match = normalized.match(/^---\n([\s\S]*?)\n---\n?/);
  if (!match) return { error: "missing YAML frontmatter" };
  const lines = match[1].split("\n");
  const top = {};
  let metadata = null;
  let mode = null;
  for (const raw of lines) {
    if (!raw.trim() || raw.trim().startsWith("#")) continue;
    const indent = raw.match(/^ */)[0].length;
    const line = raw.trim();
    if (indent === 0) {
      const index = line.indexOf(":");
      if (index === -1) return { error: "invalid top-level frontmatter line: " + line };
      const key = line.slice(0, index).trim();
      const value = line.slice(index + 1).trim();
      if (value === "") {
        top[key] = {};
        metadata = key === "metadata" ? {} : null;
        mode = key;
      } else {
        top[key] = unquote(value);
        metadata = null;
        mode = null;
      }
      continue;
    }
    if (mode !== "metadata" || !metadata) continue;
    if (indent === 2) {
      const index = line.indexOf(":");
      if (index === -1) return { error: "invalid metadata line: " + line };
      const key = line.slice(0, index).trim();
      const value = line.slice(index + 1).trim();
      if (value === "") metadata[key] = key === "requires" ? [] : {};
      else metadata[key] = unquote(value);
    } else if (indent === 4 && line.startsWith("- ")) {
      if (!Array.isArray(metadata.requires)) metadata.requires = [];
      metadata.requires.push(unquote(line.slice(2).trim()));
    } else if (indent === 4) {
      const index = line.indexOf(":");
      if (index === -1) continue;
      const key = line.slice(0, index).trim();
      const value = unquote(line.slice(index + 1).trim());
      if (!metadata.compatibility || typeof metadata.compatibility !== "object") metadata.compatibility = {};
      metadata.compatibility[key] = value;
    }
  }
  if (metadata) top.metadata = metadata;
  return { frontmatter: top, body: normalized.slice(match[0].length) };
}

function unquote(value) {
  if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
    return value.slice(1, -1);
  }
  return value;
}

export function firstSentence(description, max = 150) {
  const sentence = String(description).split(/(?<=[.!?])\s+/)[0] || "";
  return sentence.length > max ? sentence.slice(0, max - 1).trimEnd() + "…" : sentence;
}

export function renderSkillsTable(root) {
  const manifest = readJson(path.join(root, "skills-manifest.json"));
  const skillsDir = path.join(root, "skills");
  const rows = Object.entries(manifest.skills)
    .filter(([, entry]) => entry.status === "active")
    .sort(([a, ae], [b, be]) => {
      const pack = PACK_ORDER.indexOf(ae.pack) - PACK_ORDER.indexOf(be.pack);
      return pack !== 0 ? pack : a.localeCompare(b);
    })
    .map(([id, entry]) => {
      const text = fs.readFileSync(path.join(skillsDir, id, "SKILL.md"), "utf8");
      const parsed = parseFrontmatter(text);
      const description = parsed.frontmatter?.description || "";
      const purpose = firstSentence(description).replace(/\|/g, "\\|");
      return "| [`" + id + "`](skills/" + id + "/SKILL.md) | " + entry.pack + " | " + entry.source + " | " + purpose + " |";
    });
  return ["| Skill | Pack | Source | Purpose |", "| --- | --- | --- | --- |", ...rows].join("\n");
}

export function walkFiles(dir) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walkFiles(full));
    else out.push(full);
  }
  return out;
}

export function localMarkdownTargets(text) {
  const cleaned = text
    .replace(/```[\s\S]*?```/g, "")
    .replace(/`[^`]*`/g, "");
  const targets = [];
  for (const match of cleaned.matchAll(/\[[^\]]*\]\(([^)]+)\)/g)) {
    const target = match[1].trim();
    if (!target || target.startsWith("#")) continue;
    if (/^(https?:|mailto:|weave:|data:)/i.test(target)) continue;
    if (target.startsWith("/") || target.includes("<") || target.includes(">")) continue;
    targets.push(target);
  }
  return targets;
}
