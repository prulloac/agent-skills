// Lint skill descriptions for trigger clarity, length and overlap.
//
// Catches description bloat before the catalogue becomes unreadable and flags
// trigger clusters that need an explicit boundary or ownership decision.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseFrontmatter, skillDirs } from "./lib/skills.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const MAX_LENGTH = 500;
const MAX_OVERLAP = 0.4;
const STOP_WORDS = new Set(
  "the a an and or of to for in on with as by from at into when use using own owns owned via not no all any each new need needs needed before after if that this these those is are be been being has have had do does did user users skill skills across their its it can may should must will would could than then there here where which who whom whose what why how also more most less least only just such same other another every either neither nor but so yet still even while because since until unless during within without between among through over under again further once about above below up down out off per plus versus vs".split(
    " ",
  ),
);

const errors = [];
const rows = skillDirs(root).map((id) => {
  const text = fs.readFileSync(path.join(root, "skills", id, "SKILL.md"), "utf8");
  const parsed = parseFrontmatter(text);
  const description = String(parsed.frontmatter?.description || "");
  const summary = description.split(/\s+—\s+/)[0].trim() || description;
  return { id, description, summary, length: description.length };
});

for (const row of rows) {
  if (!row.description) {
    errors.push("skills/" + row.id + ": missing description");
    continue;
  }
  if (!/^use when/i.test(row.description)) {
    errors.push("skills/" + row.id + ": description must start with a 'Use when' trigger");
  }
  if (row.length > MAX_LENGTH) {
    errors.push(
      "skills/" + row.id + ": description is " + row.length + " chars (max " + MAX_LENGTH + ")",
    );
  }
}

function tokens(text) {
  return new Set(
    (text.toLowerCase().match(/[a-z][a-z0-9-]+/g) || []).filter(
      (token) => token.length > 3 && !STOP_WORDS.has(token),
    ),
  );
}

let maxOverlap = 0;
let maxPair = "";
for (let i = 0; i < rows.length; i += 1) {
  for (let j = i + 1; j < rows.length; j += 1) {
    const a = tokens(rows[i].summary);
    const b = tokens(rows[j].summary);
    const union = new Set([...a, ...b]);
    if (!union.size) continue;
    const shared = [...a].filter((token) => b.has(token)).length;
    const overlap = shared / union.size;
    if (overlap > maxOverlap) {
      maxOverlap = overlap;
      maxPair = rows[i].id + " / " + rows[j].id;
    }
    if (overlap > MAX_OVERLAP) {
      errors.push(
        "trigger overlap " +
          overlap.toFixed(2) +
          " (" +
          rows[i].id +
          " / " +
          rows[j].id +
          "); add a boundary or decide ownership",
      );
    }
  }
}

if (errors.length) {
  for (const message of errors) console.log("  FAIL " + message);
  console.error("\n[triggers] " + errors.length + " error(s)");
  process.exit(1);
}

const maxLength = rows.reduce((max, row) => Math.max(max, row.length), 0);
console.log(
  "[triggers] ok: " +
    rows.length +
    " descriptions trigger-first, max " +
    maxLength +
    " chars, max overlap " +
    maxOverlap.toFixed(2) +
    (maxPair ? " (" + maxPair + ")" : ""),
);
