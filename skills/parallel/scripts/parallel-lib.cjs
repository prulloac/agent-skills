"use strict";

const fs = require("node:fs");

const DEFAULT_SHARED = [
  "docs/BACKLOG.md",
  "docs/specs/**",
  "docs/decisions/**",
  "docs/verification/**",
  "docs/design/**",
  "docs/features/**",
  "CHANGELOG.md",
  ".env*",
  "**/.env*"
];

function normalizePath(value) {
  return String(value || "")
    .replace(/\\/g, "/")
    .replace(/^\.\//, "")
    .replace(/\/+/g, "/")
    .trim();
}

function validatePattern(value) {
  const pattern = normalizePath(value);
  if (!pattern) return "empty path";
  if (pattern.startsWith("/") || pattern.startsWith("~")) return "path must be repository-relative: " + pattern;
  if (pattern.split("/").includes("..")) return "path must not contain '..': " + pattern;
  if (/^[*?]/.test(pattern) || pattern === "." || pattern === "./") {
    return "root-wide pattern is not allowed: " + pattern;
  }
  return null;
}

function globMatch(pattern, file) {
  let normalized = normalizePath(pattern);
  if (normalized.endsWith("/")) normalized += "**";
  const target = normalizePath(file);
  let source = "^";
  for (let i = 0; i < normalized.length; i += 1) {
    const char = normalized[i];
    if (char === "*") {
      if (normalized[i + 1] === "*") {
        if (normalized[i + 2] === "/") {
          source += "(?:.*/)?";
          i += 2;
        } else {
          source += ".*";
          i += 1;
        }
      } else {
        source += "[^/]*";
      }
    } else if (char === "?") {
      source += "[^/]";
    } else {
      source += char.replace(/[.+^${}()|[\]\\]/g, "\\$&");
    }
  }
  source += "$";
  return new RegExp(source).test(target);
}

function segmentOverlap(one, two) {
  if (one === two) return true;
  const oneWild = one.includes("*") || one.includes("?");
  const twoWild = two.includes("*") || two.includes("?");
  if (!oneWild && !twoWild) return false;
  if (one === "**" || two === "**") return true;
  const literalPrefix = (segment) => {
    const index = segment.search(/[*?]/);
    return index === -1 ? segment : segment.slice(0, index);
  };
  const onePrefix = literalPrefix(one);
  const twoPrefix = literalPrefix(two);
  if (!onePrefix || !twoPrefix) return true;
  return onePrefix.startsWith(twoPrefix) || twoPrefix.startsWith(onePrefix);
}

function patternsOverlap(left, right) {
  const a = normalizePath(left).replace(/\/$/, "/**");
  const b = normalizePath(right).replace(/\/$/, "/**");
  if (!a || !b) return false;
  const leftSegments = a.split("/");
  const rightSegments = b.split("/");
  const limit = Math.min(leftSegments.length, rightSegments.length);
  for (let i = 0; i < limit; i += 1) {
    if (!segmentOverlap(leftSegments[i], rightSegments[i])) return false;
  }
  return true;
}

function loadSharedPatterns(sharedFile) {
  const patterns = [...DEFAULT_SHARED];
  if (!sharedFile) return patterns;
  const text = fs.readFileSync(sharedFile, "utf8");
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;
    patterns.push(line);
  }
  return patterns;
}

function touchesShared(pattern, sharedPatterns) {
  return sharedPatterns.some((shared) => patternsOverlap(pattern, shared));
}

function extractBackticked(cell) {
  return [...String(cell || "").matchAll(/`([^`]+)`/g)].map((match) => match[1].trim()).filter(Boolean);
}

function splitCellList(cell) {
  const trimmed = String(cell || "").trim();
  if (!trimmed || trimmed === "—" || trimmed === "-") return [];
  const backticked = extractBackticked(trimmed);
  if (backticked.length) return backticked;
  return trimmed.split(",").map((entry) => entry.trim()).filter((entry) => entry && entry !== "—" && entry !== "-");
}

function tableCells(line) {
  return line.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((cell) => cell.trim());
}

function tableLines(text) {
  return text.split(/\r?\n/).filter((line) => line.trim().startsWith("|"));
}

function isSeparator(line) {
  return /^\|?\s*:?-{3,}/.test(line.trim());
}

function parseOwnership(text) {
  const result = { present: false, slices: [], errors: [], warnings: [] };
  const match = /^##\s+Ownership\s*$/im.exec(text);
  if (!match) return result;
  result.present = true;
  const rest = text.slice(match.index + match[0].length);
  const nextHeading = /^##\s+/m.exec(rest);
  const body = nextHeading ? rest.slice(0, nextHeading.index) : rest;
  const lines = tableLines(body).filter((line) => !isSeparator(line));
  if (!lines.length) {
    result.errors.push("Ownership section has no table");
    return result;
  }
  const headers = tableCells(lines[0]).map((cell) => cell.toLowerCase());
  const required = ["slice", "paths", "symbols", "notes"];
  const missing = required.filter((name) => !headers.includes(name));
  if (missing.length) {
    result.errors.push("Ownership table is missing column(s): " + missing.join(", "));
    return result;
  }
  const column = Object.fromEntries(headers.map((name, index) => [name, index]));
  const seen = new Set();
  for (const line of lines.slice(1)) {
    const cells = tableCells(line);
    const id = cells[column.slice] || "";
    if (!id) {
      result.errors.push("Ownership row has an empty Slice cell");
      continue;
    }
    if (seen.has(id)) {
      result.errors.push("duplicate Ownership slice: " + id);
      continue;
    }
    seen.add(id);
    const paths = splitCellList(cells[column.paths]);
    const symbols = splitCellList(cells[column.symbols]);
    const notes = cells[column.notes] || "";
    if (!paths.length) result.errors.push("slice " + id + " lists no Paths");
    for (const pattern of paths) {
      const problem = validatePattern(pattern);
      if (problem) result.errors.push("slice " + id + ": " + problem);
    }
    result.slices.push({ slice: id, paths: paths.map(normalizePath), symbols, notes });
  }
  return result;
}

function parseContractPaths(text) {
  const match = /^##\s+Contract\s*$/im.exec(text);
  if (!match) return [];
  const rest = text.slice(match.index + match[0].length);
  const nextHeading = /^##\s+/m.exec(rest);
  const body = nextHeading ? rest.slice(0, nextHeading.index) : rest;
  const lines = tableLines(body).filter((line) => !isSeparator(line));
  if (lines.length < 2) return [];
  const headers = tableCells(lines[0]).map((cell) => cell.toLowerCase());
  const surfaceIndex = headers.indexOf("surface");
  const contractIndex = headers.indexOf("contract");
  if (surfaceIndex === -1 || contractIndex === -1) return [];
  const paths = [];
  for (const line of lines.slice(1)) {
    const cells = tableCells(line);
    const surface = (cells[surfaceIndex] || "").toLowerCase();
    if (!surface.includes("path")) continue;
    for (const entry of splitCellList(cells[contractIndex])) paths.push(entry);
  }
  return [...new Set(paths)];
}

function parseTable(lines, startIndex) {
  const header = tableCells(lines[startIndex]);
  const rows = [];
  let index = startIndex + 2;
  while (index < lines.length && lines[index].trim().startsWith("|")) {
    rows.push(tableCells(lines[index]));
    index += 1;
  }
  return { header, rows, next: index };
}

function parseBacklog(text) {
  const lines = text.split(/\r?\n/);
  const items = [];
  const errors = [];
  const knownSections = new Map([
    ["now", "Now"],
    ["next", "Next"],
    ["later", "Later"],
    ["blocked", "Blocked"],
    ["in review", "In review"],
    ["done", "Done"],
    ["dropped", "Dropped"]
  ]);
  let section = "";
  let index = 0;
  while (index < lines.length) {
    const heading = /^##\s+(.+?)\s*$/.exec(lines[index]);
    if (heading) {
      section = knownSections.get(heading[1].toLowerCase()) || heading[1].trim();
      index += 1;
      continue;
    }
    if (lines[index].trim().startsWith("|") && index + 1 < lines.length && isSeparator(lines[index + 1])) {
      const table = parseTable(lines, index);
      const headers = table.header.map((cell) => cell.toLowerCase());
      const column = Object.fromEntries(headers.map((name, position) => [name, position]));
      const usable = column.id !== undefined && (column.deps !== undefined || column.item !== undefined);
      if (usable) {
        for (const cells of table.rows) {
          const id = cells[column.id] || "";
          if (!/^ITEM-\d+$/.test(id)) continue;
          const deps = column.deps !== undefined ? [...String(cells[column.deps] || "").matchAll(/ITEM-\d+/g)].map((m) => m[0]) : [];
          const rowStatus = column.status !== undefined ? cells[column.status] : "";
          const status = knownSections.get(String(rowStatus || "").toLowerCase()) || section || rowStatus || "";
          items.push({
            id,
            title: column.item !== undefined ? cells[column.item] || "" : "",
            area: column.area !== undefined ? cells[column.area] || "" : "",
            pri: column.pri !== undefined ? cells[column.pri] || "" : "",
            size: column.size !== undefined ? (cells[column.size] || "").toUpperCase() : "",
            deps,
            spec: column.spec !== undefined ? cells[column.spec] || "" : "",
            status,
            blockedBy: column["blocked by"] !== undefined ? cells[column["blocked by"]] || "" : ""
          });
        }
      }
      index = table.next;
      continue;
    }
    index += 1;
  }
  const seen = new Set();
  for (const item of items) {
    if (seen.has(item.id)) errors.push("duplicate backlog item: " + item.id);
    seen.add(item.id);
  }
  return { items, errors };
}

module.exports = {
  DEFAULT_SHARED,
  normalizePath,
  validatePattern,
  globMatch,
  patternsOverlap,
  loadSharedPatterns,
  touchesShared,
  extractBackticked,
  parseOwnership,
  parseContractPaths,
  parseBacklog
};
