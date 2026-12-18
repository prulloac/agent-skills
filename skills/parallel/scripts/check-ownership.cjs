#!/usr/bin/env node
"use strict";

const fs = require("node:fs");
const { spawnSync } = require("node:child_process");
const {
  normalizePath,
  validatePattern,
  globMatch,
  patternsOverlap,
  loadSharedPatterns,
  touchesShared,
  parseOwnership
} = require("./parallel-lib.cjs");

function usage() {
  console.log(`Usage:
  check-ownership.cjs --spec <spec-file> [--expect <slices>] [--shared-file <file>]
  check-ownership.cjs --spec <spec-file> --slice <name> --diff <file> [<file>...]
  check-ownership.cjs --spec <spec-file> --slice <name> --git <base>..<head>

Exit codes: 0 ok, 1 usage/input error, 2 ownership violation.`);
}

function parseArgs(argv) {
  const options = { spec: null, slice: null, diff: [], git: null, sharedFile: null, expect: null, json: false };
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === "--help" || arg === "-h") options.help = true;
    else if (arg === "--json") options.json = true;
    else if (arg === "--spec") options.spec = argv[++index];
    else if (arg === "--slice") options.slice = argv[++index];
    else if (arg === "--git") options.git = argv[++index];
    else if (arg === "--shared-file") options.sharedFile = argv[++index];
    else if (arg === "--expect") options.expect = Number(argv[++index]);
    else if (arg === "--diff") {
      while (index + 1 < argv.length && !argv[index + 1].startsWith("--")) {
        options.diff.push(...argv[index + 1].split(",").map((entry) => entry.trim()).filter(Boolean));
        index += 1;
      }
    } else {
      throw new Error("unknown argument: " + arg);
    }
  }
  return options;
}

function gitChangedFiles(range) {
  const result = spawnSync("git", ["diff", "--name-only", range], { encoding: "utf8" });
  if (result.status !== 0) {
    throw new Error("git diff failed: " + (result.stderr || result.stdout || "unknown error").trim());
  }
  return result.stdout.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
}

function main() {
  let options;
  try {
    options = parseArgs(process.argv.slice(2));
  } catch (error) {
    console.error("check-ownership: " + error.message);
    return 1;
  }
  if (options.help) {
    usage();
    return 0;
  }
  if (!options.spec) {
    console.error("check-ownership: --spec is required");
    usage();
    return 1;
  }
  if (options.expect !== null && (!Number.isInteger(options.expect) || options.expect < 1)) {
    console.error("check-ownership: --expect must be a positive integer");
    return 1;
  }
  if ((options.diff.length || options.git) && !options.slice) {
    console.error("check-ownership: --slice is required with --diff or --git");
    return 1;
  }

  let text;
  try {
    text = fs.readFileSync(options.spec, "utf8");
  } catch (error) {
    console.error("check-ownership: cannot read " + options.spec + ": " + error.message);
    return 1;
  }
  let shared;
  try {
    shared = loadSharedPatterns(options.sharedFile);
  } catch (error) {
    console.error("check-ownership: cannot read shared patterns: " + error.message);
    return 1;
  }

  const parsed = parseOwnership(text);
  const violations = [...parsed.errors];
  const warnings = [...parsed.warnings];

  if (!parsed.present) {
    if (options.diff.length || options.git) {
      console.error("check-ownership: " + options.spec + " has no ## Ownership section");
      return 2;
    }
    const message = "no ## Ownership section in " + options.spec;
    if (options.expect && options.expect > 1) warnings.push(message + "; multi-slice dispatch needs explicit ownership");
    else warnings.push(message);
  } else {
    for (const slice of parsed.slices) {
      for (const pattern of slice.paths) {
        if (touchesShared(pattern, shared) && !/\bserialized\b/i.test(slice.notes)) {
          violations.push("slice " + slice.slice + " lists shared artifact " + pattern + " without 'serialized:' in Notes");
        }
      }
      for (let i = 0; i < slice.paths.length; i += 1) {
        for (let j = i + 1; j < slice.paths.length; j += 1) {
          if (patternsOverlap(slice.paths[i], slice.paths[j])) {
            warnings.push("slice " + slice.slice + " repeats overlapping paths: " + slice.paths[i] + " and " + slice.paths[j]);
          }
        }
      }
    }
    for (let i = 0; i < parsed.slices.length; i += 1) {
      for (let j = i + 1; j < parsed.slices.length; j += 1) {
        const left = parsed.slices[i];
        const right = parsed.slices[j];
        for (const leftPath of left.paths) {
          for (const rightPath of right.paths) {
            if (patternsOverlap(leftPath, rightPath)) {
              violations.push("slices " + left.slice + " and " + right.slice + " overlap: " + leftPath + " / " + rightPath);
            }
          }
        }
      }
    }
    if (options.expect && parsed.slices.length !== options.expect) {
      warnings.push("expected " + options.expect + " slice(s), found " + parsed.slices.length);
    }
  }

  let slice = null;
  if (options.slice) {
    slice = parsed.slices.find((entry) => entry.slice === options.slice);
    if (!slice) {
      violations.push("slice not found in Ownership table: " + options.slice);
    }
  }

  let changed = [];
  if (options.diff.length || options.git) {
    if (options.git) {
      try {
        changed.push(...gitChangedFiles(options.git));
      } catch (error) {
        console.error("check-ownership: " + error.message);
        return 1;
      }
    }
    changed.push(...options.diff);
    changed = [...new Set(changed.map(normalizePath).filter(Boolean))];
    if (slice) {
      for (const file of changed) {
        const problem = validatePattern(file);
        if (problem) {
          violations.push("changed path is unsafe: " + problem);
          continue;
        }
        if (touchesShared(file, shared)) {
          violations.push(file + " is a shared artifact; only the controller edits it");
          continue;
        }
        if (!slice.paths.some((pattern) => globMatch(pattern, file))) {
          violations.push(file + " is outside the paths allowed for slice " + slice.slice);
        }
      }
    }
  }

  const ok = violations.length === 0;
  if (options.json) {
    console.log(JSON.stringify({ ok, spec: options.spec, slice: options.slice, slices: parsed.slices, changed, warnings, violations }, null, 2));
  } else {
    for (const warning of warnings) console.log("warn " + warning);
    for (const violation of violations) console.log("FAIL " + violation);
    if (ok) {
      console.log("ok   ownership " + (slice ? "slice " + slice.slice : "table") + " in " + options.spec);
    }
  }
  return ok ? 0 : 2;
}

process.exitCode = main();
