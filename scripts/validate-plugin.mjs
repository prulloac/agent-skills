import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  MCP_SCHEMA,
  PLUGIN_SCHEMA,
  localMarkdownTargets,
  parseFrontmatter,
  readJson,
  skillDirs,
  walkFiles,
} from "./lib/skills.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const errors = [];
const warnings = [];
const fail = (message) => errors.push(message);
const warn = (message) => warnings.push(message);

const allowedPlugin = new Set([
  "$schema", "name", "version", "description", "author", "homepage",
  "repository", "license", "keywords", "extensions",
]);
const allowedSkillFields = new Set(["name", "description", "license", "compatibility", "allowed-tools", "metadata"]);
const nameRe = /^[a-z0-9][a-z0-9.-]*[a-z0-9]$/;
const skillNameRe = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const semverRe = /^\d+\.\d+\.\d+(?:[-+][0-9A-Za-z.-]+)?$/;

function checkName(name, where) {
  if (!name) return fail(where + ": missing name");
  if (name.length < 1 || name.length > 64) fail(where + ": name must be 1-64 characters");
  if (!nameRe.test(name)) fail(where + ": name must use lowercase letters, numbers, dots and hyphens, start/end alphanumeric");
  if (name.includes("--") || name.includes("..")) fail(where + ": name must not contain consecutive hyphens or dots");
}

const pluginFile = path.join(root, "plugin.json");
if (!fs.existsSync(pluginFile)) fail("plugin.json is missing");
let plugin = null;
try {
  plugin = readJson(pluginFile);
} catch (error) {
  fail("plugin.json is not valid JSON: " + error.message);
}
if (plugin) {
  for (const key of Object.keys(plugin)) if (!allowedPlugin.has(key)) fail("plugin.json: unknown top-level field " + key);
  if (plugin.$schema !== PLUGIN_SCHEMA) fail("plugin.json: $schema must be " + PLUGIN_SCHEMA);
  checkName(plugin.name, "plugin.json");
  for (const key of ["version", "description", "homepage", "repository", "license"]) {
    if (plugin[key] !== undefined && typeof plugin[key] !== "string") fail("plugin.json: " + key + " must be a string");
  }
  if (plugin.version && !semverRe.test(plugin.version)) warn("plugin.json: version should be semantic versioning");
  if (plugin.author !== undefined) {
    if (typeof plugin.author !== "object" || plugin.author === null || Array.isArray(plugin.author)) {
      fail("plugin.json: author must be an object");
    } else {
      for (const key of Object.keys(plugin.author)) {
        if (!["name", "email", "url"].includes(key)) fail("plugin.json: author may only contain name, email, url");
        else if (typeof plugin.author[key] !== "string") fail("plugin.json: author." + key + " must be a string");
      }
    }
  }
  if (plugin.keywords !== undefined && (!Array.isArray(plugin.keywords) || plugin.keywords.some((k) => typeof k !== "string"))) {
    fail("plugin.json: keywords must be an array of strings");
  }
  if (plugin.extensions !== undefined && (typeof plugin.extensions !== "object" || plugin.extensions === null || Array.isArray(plugin.extensions))) {
    fail("plugin.json: extensions must be an object");
  }
  if (plugin.extensions) {
    for (const [namespace, value] of Object.entries(plugin.extensions)) {
      if (!/^[a-z0-9]+(?:\.[a-z0-9-]+)+$/.test(namespace)) warn("plugin.json: extension namespace should be reverse-domain: " + namespace);
      if (typeof value !== "object" || value === null || Array.isArray(value)) fail("plugin.json: extensions." + namespace + " must be an object");
    }
  }
}

const mcpFile = path.join(root, "mcp.json");
if (fs.existsSync(mcpFile)) {
  let mcp = null;
  try {
    mcp = readJson(mcpFile);
  } catch (error) {
    fail("mcp.json is not valid JSON: " + error.message);
  }
  if (mcp) {
    for (const key of Object.keys(mcp)) if (!["$schema", "mcpServers"].includes(key)) fail("mcp.json: unknown top-level field " + key);
    if (mcp.$schema !== MCP_SCHEMA) fail("mcp.json: $schema must be " + MCP_SCHEMA);
    const versionOf = (uri) => String(uri || "").match(/schemas\/(\d+\.\d+\.\d+)\//)?.[1];
    if (versionOf(plugin?.$schema) !== versionOf(mcp.$schema)) fail("mcp.json: $schema version must match plugin.json");
    if (typeof mcp.mcpServers !== "object" || mcp.mcpServers === null || Array.isArray(mcp.mcpServers)) {
      fail("mcp.json: mcpServers must be an object");
    } else {
      for (const [name, server] of Object.entries(mcp.mcpServers)) {
        const where = "mcp.json: server " + name;
        if (typeof server !== "object" || server === null || Array.isArray(server)) {
          fail(where + " must be an object");
          continue;
        }
        if (server.type === "stdio") {
          for (const key of Object.keys(server)) if (!["type", "command", "args", "env", "cwd"].includes(key)) fail(where + ": unknown stdio field " + key);
          if (typeof server.command !== "string" || !server.command) fail(where + ": command is required");
          else if (/\s/.test(server.command)) fail(where + ": command must be a single executable token");
          if (server.args !== undefined && (!Array.isArray(server.args) || server.args.some((a) => typeof a !== "string"))) fail(where + ": args must be strings");
          if (server.env !== undefined && (typeof server.env !== "object" || server.env === null || Array.isArray(server.env))) fail(where + ": env must be an object");
          if (server.env && ("PLUGIN_ROOT" in server.env || "PLUGIN_DATA" in server.env)) fail(where + ": env must not define PLUGIN_ROOT or PLUGIN_DATA");
          if (server.cwd !== undefined && typeof server.cwd !== "string") fail(where + ": cwd must be a string");
        } else if (server.type === "streamable-http" || server.type === "sse") {
          for (const key of Object.keys(server)) if (!["type", "url", "headers"].includes(key)) fail(where + ": unknown transport field " + key);
          if (typeof server.url !== "string") fail(where + ": url is required");
          else {
            let url;
            try {
              url = new URL(server.url);
            } catch {
              fail(where + ": url must be absolute");
            }
            if (url) {
              if (url.username || url.password) fail(where + ": url must not contain user information");
              if (url.hash) fail(where + ": url must not contain a fragment");
              const loopback = ["localhost", "127.0.0.1", "::1", "[::1]"].includes(url.hostname);
              if (url.protocol !== "https:" && !(url.protocol === "http:" && loopback)) fail(where + ": non-loopback endpoints must use HTTPS");
            }
          }
          if (server.headers !== undefined) {
            if (typeof server.headers !== "object" || server.headers === null || Array.isArray(server.headers)) {
              fail(where + ": headers must be an object");
            } else {
              for (const [key, value] of Object.entries(server.headers)) {
                if (typeof value !== "string") fail(where + ": header values must be strings");
                if (/authorization|api[-_]?key|token|secret/i.test(key) || /Bearer\s|token=/i.test(value)) warn(where + ": headers must not embed credentials; use client-managed auth");
              }
            }
          }
        } else {
          fail(where + ": type must be stdio, streamable-http or sse");
        }
      }
    }
  }
} else {
  warn("mcp.json is absent; clients treat that as no MCP component");
}

const skillsDir = path.join(root, "skills");
if (!fs.existsSync(skillsDir) || !fs.statSync(skillsDir).isDirectory()) fail("skills/ fixed location is missing");
const allSkillFiles = walkFiles(skillsDir).filter((file) => path.basename(file) === "SKILL.md");
for (const file of allSkillFiles) {
  const rel = path.relative(root, file).split(path.sep).join("/");
  if (!/^skills\/[a-z0-9-]+\/SKILL\.md$/.test(rel)) fail(rel + ": skills must be immediate children of skills/<id>/SKILL.md (no nesting)");
}
const ids = skillDirs(root);
if (ids.length === 0) fail("skills/ contains no skills");
for (const id of ids) {
  const dir = path.join(skillsDir, id);
  const text = fs.readFileSync(path.join(dir, "SKILL.md"), "utf8");
  const parsed = parseFrontmatter(text);
  if (parsed.error) {
    fail("skills/" + id + "/SKILL.md: " + parsed.error);
    continue;
  }
  const frontmatter = parsed.frontmatter;
  for (const key of Object.keys(frontmatter)) if (!allowedSkillFields.has(key)) fail("skills/" + id + "/SKILL.md: unknown frontmatter field " + key);
  if (frontmatter.name !== id) fail("skills/" + id + "/SKILL.md: name must equal directory (" + frontmatter.name + ")");
  if (!skillNameRe.test(frontmatter.name || "")) fail("skills/" + id + "/SKILL.md: name must be lowercase kebab-case");
  if (typeof frontmatter.description !== "string" || !frontmatter.description.trim()) {
    fail("skills/" + id + "/SKILL.md: description is required");
  } else {
    if (frontmatter.description.length > 1024) fail("skills/" + id + "/SKILL.md: description exceeds 1024 characters");
    if (!/use when|use this skill when/i.test(frontmatter.description)) warn("skills/" + id + "/SKILL.md: description should include a 'Use when' trigger");
  }
  if (frontmatter.license !== undefined && typeof frontmatter.license !== "string") fail("skills/" + id + "/SKILL.md: license must be a string");
  if (frontmatter.compatibility !== undefined) {
    if (typeof frontmatter.compatibility !== "string") fail("skills/" + id + "/SKILL.md: compatibility must be a string");
    else if (frontmatter.compatibility.length < 1 || frontmatter.compatibility.length > 500) fail("skills/" + id + "/SKILL.md: compatibility must be 1-500 characters");
  }
  const metadata = frontmatter.metadata;
  if (!metadata || typeof metadata !== "object" || Array.isArray(metadata)) {
    fail("skills/" + id + "/SKILL.md: metadata block is required");
  } else {
    for (const [key, value] of Object.entries(metadata)) {
      if (typeof value !== "string") fail("skills/" + id + "/SKILL.md: metadata." + key + " must be a string (Agent Skills metadata is a string-to-string map)");
    }
    if (typeof metadata.version !== "string" || !semverRe.test(metadata.version)) fail("skills/" + id + "/SKILL.md: metadata.version must be semver");
    if (metadata.requires !== undefined && typeof metadata.requires !== "string") fail("skills/" + id + "/SKILL.md: metadata.requires must be a comma-separated string");
  }
  for (const target of localMarkdownTargets(text)) {
    const clean = target.split("#")[0].split("?")[0];
    if (!clean) continue;
    if (!/^(references|assets|scripts|templates|examples)\//.test(clean) && !/^\.{1,2}\//.test(clean)) continue;
    if (!fs.existsSync(path.resolve(dir, clean))) fail("skills/" + id + "/SKILL.md: broken local link " + clean);
  }
}

// Upstream product names to reject in skill files. Assembled from letters
// written separately so this guard file stays free of the words it bans.
const bannedNames = [
  ["n", "a", "v", "i"],
  ["w", "e", "a", "v", "e"],
].map((letters) => letters.join(""));
const externalNameRe = new RegExp(
  "(^|[^A-Za-z0-9_])(" + bannedNames.join("|") + ")([^A-Za-z0-9_]|$)",
  "i"
);
for (const file of walkFiles(skillsDir)) {
  if (!/\.(md|markdown|txt|json|ya?ml|mjs|cjs|js|ts|tsx)$/i.test(file)) continue;
  if (externalNameRe.test(fs.readFileSync(file, "utf8"))) {
    fail(path.relative(root, file) + ": skill files must not name an external product");
  }
}

const realRoot = fs.realpathSync(root);
const extensionFiles = fs.existsSync(path.join(root, "com.github.copilot"))
  ? walkFiles(path.join(root, "com.github.copilot"))
  : [];
for (const file of [pluginFile, ...(fs.existsSync(mcpFile) ? [mcpFile] : []), ...walkFiles(skillsDir), ...extensionFiles]) {
  const real = fs.realpathSync(file);
  if (real !== realRoot && !real.startsWith(realRoot + path.sep)) fail(path.relative(root, file) + ": path resolves outside the plugin root");
}

for (const id of ["archive", ".agents"]) {
  if (fs.existsSync(path.join(root, id, "skills"))) warn(id + "/skills exists; only root skills/ is discovered");
}

for (const message of warnings) console.log("  warn " + message);
for (const message of errors) console.log("  FAIL " + message);
if (errors.length) {
  console.error("\n[plugin] " + errors.length + " error(s)");
  process.exit(1);
}
console.log("[plugin] ok: " + ids.length + " skills, plugin.json + mcp.json conform to Agent Plugins 1.0.0" + (warnings.length ? " (" + warnings.length + " warning(s))" : ""));
