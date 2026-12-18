#!/usr/bin/env node
"use strict";

const fs = require("node:fs");
const path = require("node:path");
const {
  normalizePath,
  validatePattern,
  patternsOverlap,
  loadSharedPatterns,
  touchesShared,
  parseOwnership,
  parseContractPaths,
  parseBacklog
} = require("./parallel-lib.cjs");

const PRIORITY_RANK = { P0: 0, P1: 1, P2: 2, P3: 3 };

function usage() {
  console.log(`Usage: plan-workers.cjs [options]

Options:
  --backlog <file>     Backlog file (default docs/BACKLOG.md)
  --specs <dir>        Specs directory (default docs/specs)
  --workers <n>        Number of workers (default 2)
  --sections <csv>     Open sections to consider (default Now,Next)
  --plan <file>        Optional JSON path map {tasks: {ITEM-NNN: {paths, symbols, checks}}}
  --shared-file <file> Extra shared-artifact patterns, one per line
  --strict             Exit 2 when planning warnings exist
  --json               Emit JSON instead of Markdown
  --help               Show this help

Exit codes: 0 plan produced, 1 fatal input error, 2 strict warnings.`);
}

function parseArgs(argv) {
  const options = {
    backlog: "docs/BACKLOG.md",
    specs: "docs/specs",
    workers: 2,
    sections: ["Now", "Next"],
    plan: null,
    sharedFile: null,
    strict: false,
    json: false
  };
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === "--help" || arg === "-h") options.help = true;
    else if (arg === "--strict") options.strict = true;
    else if (arg === "--json") options.json = true;
    else if (arg === "--backlog") options.backlog = argv[++index];
    else if (arg === "--specs") options.specs = argv[++index];
    else if (arg === "--plan") options.plan = argv[++index];
    else if (arg === "--shared-file") options.sharedFile = argv[++index];
    else if (arg === "--workers") options.workers = Number(argv[++index]);
    else if (arg === "--sections") options.sections = String(argv[++index] || "").split(",").map((s) => s.trim()).filter(Boolean);
    else throw new Error("unknown argument: " + arg);
  }
  if (!Number.isInteger(options.workers) || options.workers < 1) throw new Error("--workers must be a positive integer");
  if (!options.sections.length) throw new Error("--sections must name at least one section");
  return options;
}

function loadPlan(file) {
  if (!file) return {};
  const data = JSON.parse(fs.readFileSync(file, "utf8"));
  const tasks = data && typeof data.tasks === "object" && data.tasks !== null ? data.tasks : {};
  const out = {};
  for (const [id, entry] of Object.entries(tasks)) {
    if (!entry || typeof entry !== "object") throw new Error("plan entry " + id + " must be an object");
    const paths = Array.isArray(entry.paths) ? entry.paths.map(String) : [];
    const symbols = Array.isArray(entry.symbols) ? entry.symbols.map(String) : [];
    const checks = Array.isArray(entry.checks) ? entry.checks.map(String) : [];
    out[id] = { paths, symbols, checks };
  }
  return out;
}

function specKey(value) {
  const number = /(?:^|[^\d])(\d+)(?:[^\d]|$)/.exec(value);
  return number ? String(Number(number[1])) : null;
}

function resolveSpec(item, specsDir) {
  const raw = String(item.spec || "").replace(/`/g, "").trim();
  if (!raw || raw === "—" || raw === "-") return null;
  if (raw.includes(".md") || raw.includes("/")) {
    const direct = path.resolve(raw);
    if (fs.existsSync(direct)) return direct;
    const beside = path.join(specsDir, path.basename(raw));
    return fs.existsSync(beside) ? beside : null;
  }
  if (!fs.existsSync(specsDir)) return null;
  const wanted = specKey(raw);
  if (!wanted) return null;
  const candidates = fs.readdirSync(specsDir).filter((file) => /^\d+.*\.md$/.test(file));
  const match = candidates.find((file) => specKey(file) === wanted);
  return match ? path.join(specsDir, match) : null;
}

function collectTaskInputs(item, planEntry, specsDir, shared, warnings) {
  const paths = [];
  let source = "none";
  const symbols = [];
  const checks = [];
  if (planEntry) {
    paths.push(...planEntry.paths);
    symbols.push(...planEntry.symbols);
    checks.push(...planEntry.checks);
    if (paths.length) source = "plan";
  }
  const specFile = resolveSpec(item, specsDir);
  if (specFile) {
    let text = "";
    try {
      text = fs.readFileSync(specFile, "utf8");
    } catch (error) {
      warnings.push(item.id + ": cannot read spec " + specFile + ": " + error.message);
    }
    if (text) {
      const ownership = parseOwnership(text);
      for (const error of ownership.errors) warnings.push(item.id + ": Ownership: " + error);
      if (ownership.present && ownership.slices.length) {
        const owned = ownership.slices.flatMap((slice) => slice.paths);
        if (!paths.length && owned.length) {
          paths.push(...owned);
          source = "ownership";
        }
        for (const slice of ownership.slices) symbols.push(...slice.symbols);
      } else if (!paths.length) {
        const inferred = parseContractPaths(text);
        if (inferred.length) {
          paths.push(...inferred);
          source = "inferred";
        }
      }
    }
  } else if (String(item.spec || "").trim() && !["—", "-"].includes(String(item.spec || "").trim())) {
    warnings.push(item.id + ": spec '" + item.spec + "' was not found");
  }

  const cleanPaths = [];
  for (const raw of [...new Set(paths.map(normalizePath).filter(Boolean))]) {
    const problem = validatePattern(raw);
    if (problem) warnings.push(item.id + ": " + problem);
    else cleanPaths.push(raw);
  }
  const sharedPaths = cleanPaths.filter((pattern) => touchesShared(pattern, shared));
  return { paths: cleanPaths, source, symbols: [...new Set(symbols.filter(Boolean))], checks: [...new Set(checks.filter(Boolean))], sharedPaths, specFile };
}

function isDone(item) {
  return item && item.status.toLowerCase() === "done";
}

function weightOf(item, warnings) {
  if (item.size === "S") return 1;
  if (item.size === "M") return 2;
  if (item.size === "L") return 3;
  warnings.push(item.id + ": size '" + (item.size || "?") + "' is not S/M/L; treating as M");
  return 2;
}

function priorityOf(item) {
  const rank = PRIORITY_RANK[String(item.pri || "").toUpperCase()];
  return rank === undefined ? 9 : rank;
}

function pairConflict(left, right) {
  for (const a of left.paths) {
    for (const b of right.paths) {
      if (patternsOverlap(a, b)) return { kind: "path", detail: a + " / " + b };
    }
  }
  for (const symbol of left.symbols) {
    if (right.symbols.includes(symbol)) return { kind: "symbol", detail: symbol };
  }
  return null;
}

function reaches(adjacency, start, target) {
  const stack = [start];
  const seen = new Set();
  while (stack.length) {
    const current = stack.pop();
    if (current === target) return true;
    if (seen.has(current)) continue;
    seen.add(current);
    for (const next of adjacency.get(current) || []) stack.push(next);
  }
  return false;
}

function longestChain(ids, dependencies, weights) {
  const ordered = [...ids].sort();
  const memo = new Map();
  const visit = (id, trail) => {
    if (memo.has(id)) return memo.get(id);
    if (trail.has(id)) return { weight: 0, chain: [] };
    trail.add(id);
    let best = { weight: weights.get(id) || 1, chain: [id] };
    for (const next of dependencies.get(id) || []) {
      if (!ids.has(next) || trail.has(next)) continue;
      const tail = visit(next, trail);
      const candidate = { weight: (weights.get(id) || 1) + tail.weight, chain: [id, ...tail.chain] };
      if (candidate.weight > best.weight) best = candidate;
    }
    trail.delete(id);
    memo.set(id, best);
    return best;
  };
  let best = { weight: 0, chain: [] };
  for (const id of ordered) {
    const candidate = visit(id, new Set());
    if (candidate.weight > best.weight) best = candidate;
  }
  return [...best.chain].reverse();
}

function formatWorkerSchedule(workers) {
  return workers.map((worker) => ({
    worker: worker.index,
    load: worker.load,
    tasks: worker.tasks
  }));
}

function buildReport(options) {
  const fatal = [];
  const warnings = [];
  let backlogText;
  try {
    backlogText = fs.readFileSync(options.backlog, "utf8");
  } catch (error) {
    return { fatal: ["cannot read backlog " + options.backlog + ": " + error.message] };
  }
  const backlog = parseBacklog(backlogText);
  fatal.push(...backlog.errors);
  if (!backlog.items.length) fatal.push("no backlog rows found in " + options.backlog);

  let plan = {};
  try {
    plan = loadPlan(options.plan);
  } catch (error) {
    fatal.push("cannot read plan: " + error.message);
  }
  let shared;
  try {
    shared = loadSharedPatterns(options.sharedFile);
  } catch (error) {
    fatal.push("cannot read shared patterns: " + error.message);
  }
  if (fatal.length) return { fatal };

  const byId = new Map(backlog.items.map((item) => [item.id, item]));
  const wantedSections = new Set(options.sections.map((section) => section.toLowerCase()));
  const selected = [];
  const excluded = [];
  const blocked = [];
  for (const item of backlog.items) {
    if (isDone(item) || ["dropped", "in review"].includes(item.status.toLowerCase())) continue;
    if (item.status.toLowerCase() === "blocked") {
      blocked.push({ id: item.id, reason: "blocked" + (item.blockedBy ? ": " + item.blockedBy : "") });
      continue;
    }
    if (wantedSections.has(item.status.toLowerCase())) selected.push(item);
    else excluded.push({ id: item.id, reason: "status " + (item.status || "unknown") + " is outside --sections" });
  }

  const inputs = new Map();
  const eligible = [];
  for (const item of selected) {
    if (item.size === "L") {
      excluded.push({ id: item.id, reason: "size L: split or promote before dispatch" });
      continue;
    }
    const input = collectTaskInputs(item, plan[item.id], options.specs, shared, warnings);
    if (!input.paths.length) {
      excluded.push({ id: item.id, reason: "not parallel-ready: paths undeclared" });
      warnings.push(item.id + ": paths undeclared (add Ownership Paths, Contract Paths, or --plan)");
      continue;
    }
    if (input.sharedPaths.length) {
      excluded.push({ id: item.id, reason: "serialized controller task: touches shared " + input.sharedPaths.join(", ") });
      warnings.push(item.id + ": touches shared artifact " + input.sharedPaths.join(", "));
      continue;
    }
    const hasSpec = Boolean(String(item.spec || "").trim()) && !["—", "-"].includes(String(item.spec || "").trim());
    if (hasSpec && !input.specFile) {
      excluded.push({ id: item.id, reason: "not parallel-ready: spec not found" });
      warnings.push(item.id + ": spec not found");
      continue;
    }
    if (input.source === "inferred") warnings.push(item.id + ": paths inferred from spec Contract; prefer ## Ownership");
    inputs.set(item.id, input);
    eligible.push(item);
  }

  const dependencies = new Map();
  const dependents = new Map();
  const candidateIds = new Set(selected.map((item) => item.id));
  for (const item of selected) {
    dependencies.set(item.id, []);
    dependents.set(item.id, []);
  }
  for (const item of selected) {
    for (const depId of item.deps) {
      const dep = byId.get(depId);
      if (!dep) {
        fatal.push(item.id + ": unknown dependency " + depId);
        continue;
      }
      if (isDone(dep)) continue;
      if (candidateIds.has(depId)) {
        dependencies.get(item.id).push(depId);
        dependents.get(depId).push(item.id);
      } else if (!blocked.some((entry) => entry.id === item.id)) {
        blocked.push({ id: item.id, reason: "waiting on " + depId + " (" + (dep.status || "open") + ")" });
      }
    }
  }
  if (fatal.length) return { fatal };

  const state = new Map();
  const visit = (id) => {
    if (state.get(id) === "done") return;
    if (state.get(id) === "visiting") {
      fatal.push("dependency cycle at " + id);
      return;
    }
    state.set(id, "visiting");
    for (const next of dependencies.get(id) || []) visit(next);
    state.set(id, "done");
  };
  for (const id of candidateIds) visit(id);
  if (fatal.length) return { fatal };

  const excludedIds = new Set(excluded.map((entry) => entry.id));
  const blockedIds = new Set(blocked.map((entry) => entry.id));
  let changed = true;
  while (changed) {
    changed = false;
    for (const item of selected) {
      if (excludedIds.has(item.id) || blockedIds.has(item.id)) continue;
      for (const depId of item.deps || []) {
        if (candidateIds.has(depId) && (excludedIds.has(depId) || blockedIds.has(depId)) && !isDone(byId.get(depId))) {
          blocked.push({ id: item.id, reason: "waiting on " + depId + " (not schedulable)" });
          blockedIds.add(item.id);
          changed = true;
          break;
        }
      }
    }
  }

  const schedulable = eligible.filter((item) => !excludedIds.has(item.id) && !blockedIds.has(item.id));
  const schedulableIds = new Set(schedulable.map((item) => item.id));
  for (const item of schedulable) {
    item._weight = weightOf(item, warnings);
    const input = inputs.get(item.id);
    item._symbols = input.symbols;
  }

  const precedence = new Map(schedulable.map((item) => [item.id, new Set()]));
  for (const item of schedulable) {
    for (const depId of dependencies.get(item.id) || []) {
      if (schedulableIds.has(depId)) precedence.get(item.id).add(depId);
    }
  }

  const conflicts = [];
  const sortedForConflicts = [...schedulable].sort((a, b) => priorityOf(a) - priorityOf(b) || a.id.localeCompare(b.id));
  for (let i = 0; i < sortedForConflicts.length; i += 1) {
    for (let j = i + 1; j < sortedForConflicts.length; j += 1) {
      const left = sortedForConflicts[i];
      const right = sortedForConflicts[j];
      const conflict = pairConflict(
        { paths: inputs.get(left.id).paths, symbols: left._symbols },
        { paths: inputs.get(right.id).paths, symbols: right._symbols }
      );
      if (!conflict) continue;
      const leftBeforeRight = reaches(precedence, right.id, left.id);
      const rightBeforeLeft = reaches(precedence, left.id, right.id);
      let before = left.id;
      let after = right.id;
      if (rightBeforeLeft) {
        before = right.id;
        after = left.id;
      } else if (!leftBeforeRight) {
        precedence.get(right.id).add(left.id);
      }
      conflicts.push({
        a: left.id,
        b: right.id,
        kind: conflict.kind,
        detail: conflict.detail,
        serialized: before + " before " + after
      });
      warnings.push(left.id + " and " + right.id + " overlap (" + conflict.kind + ": " + conflict.detail + "); serialized");
    }
  }

  const ids = new Set(schedulable.map((item) => item.id));
  const weights = new Map(schedulable.map((item) => [item.id, item._weight]));
  const criticalPath = longestChain(ids, dependencies, weights);

  const indegree = new Map(schedulable.map((item) => [item.id, 0]));
  for (const [id, predecessors] of precedence) {
    for (const pred of predecessors) {
      if (indegree.has(id) && indegree.has(pred)) indegree.set(id, indegree.get(id) + 1);
    }
  }
  const itemMap = new Map(schedulable.map((item) => [item.id, item]));
  const topo = [];
  const remaining = new Set(ids);
  while (remaining.size) {
    const ready = [...remaining].filter((id) => indegree.get(id) === 0);
    if (!ready.length) {
      fatal.push("precedence cycle among " + [...remaining].join(", "));
      break;
    }
    ready.sort((a, b) => priorityOf(itemMap.get(a)) - priorityOf(itemMap.get(b)) || weights.get(b) - weights.get(a) || a.localeCompare(b));
    const next = ready[0];
    topo.push(next);
    remaining.delete(next);
    for (const candidate of remaining) {
      if (precedence.get(candidate).has(next)) indegree.set(candidate, indegree.get(candidate) - 1);
    }
  }
  if (fatal.length) return { fatal };

  const workers = Array.from({ length: options.workers }, (_, index) => ({
    index: index + 1,
    nextFree: 0,
    load: 0,
    tasks: []
  }));
  const finish = new Map();
  const intervals = [];
  for (const id of topo) {
    const item = itemMap.get(id);
    const readyTime = Math.max(0, ...(precedence.get(id) ? [...precedence.get(id)].map((pred) => finish.get(pred) || 0) : [0]));
    let chosen = workers[0];
    let chosenStart = Infinity;
    for (const worker of workers) {
      const start = Math.max(readyTime, worker.nextFree);
      if (start < chosenStart || (start === chosenStart && worker.load < chosen.load)) {
        chosen = worker;
        chosenStart = start;
      }
    }
    const weight = weights.get(id);
    const start = chosenStart;
    const end = start + weight;
    chosen.nextFree = end;
    chosen.load += weight;
    finish.set(id, end);
    const input = inputs.get(id);
    chosen.tasks.push({
      id,
      title: item.title,
      size: item.size,
      weight,
      start,
      finish: end,
      paths: input.paths,
      source: input.source,
      serialAfter: conflicts
        .filter((entry) => (entry.a === id || entry.b === id) && entry.serialized.includes(" before " + id))
        .map((entry) => entry.serialized.split(" before ")[0])
    });
    intervals.push([start, end]);
  }

  const events = intervals.flatMap(([start, end]) => [[start, 1], [end, -1]]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  let active = 0;
  let peak = 0;
  for (const [, delta] of events) {
    active += delta;
    peak = Math.max(peak, active);
  }

  let recommendation = "parallel";
  let recommendationReason = "independent slices can run on separate workers";
  if (schedulable.length < 2) {
    recommendation = "serial";
    recommendationReason = "fewer than two schedulable tasks";
  } else if (peak < 2) {
    recommendation = "serial";
    recommendationReason = "dependencies or ownership conflicts leave no safe overlap";
  }

  const waves = [];
  const waveOf = new Map();
  for (const id of topo) {
    const deps = (dependencies.get(id) || []).filter((depId) => ids.has(depId));
    const wave = deps.length ? Math.max(...deps.map((depId) => waveOf.get(depId) || 0)) + 1 : 0;
    waveOf.set(id, wave);
    if (!waves[wave]) waves[wave] = [];
    waves[wave].push(id);
  }

  const checks = [...new Set(schedulable.flatMap((item) => inputs.get(item.id).checks))];
  return {
    fatal: [],
    warnings: [...new Set(warnings)],
    report: {
      options: {
        backlog: options.backlog,
        specs: options.specs,
        workers: options.workers,
        sections: options.sections
      },
      waves: waves.map((ids, index) => ({ wave: index, tasks: ids || [] })),
      workers: formatWorkerSchedule(workers),
      scheduled: schedulable.map((item) => item.id),
      blocked: blocked.sort((a, b) => a.id.localeCompare(b.id)),
      excluded: excluded.sort((a, b) => a.id.localeCompare(b.id)),
      conflicts,
      criticalPath,
      recommendation,
      recommendationReason,
      checks,
      warnings: [...new Set(warnings)]
    }
  };
}

function renderMarkdown(report) {
  const lines = [];
  lines.push("# Parallel plan");
  lines.push("");
  lines.push("Source: " + report.options.backlog + " | workers: " + report.options.workers + " | sections: " + report.options.sections.join(", "));
  lines.push("");
  lines.push("## Waves");
  if (!report.waves.length) lines.push("- none");
  for (const wave of report.waves) {
    lines.push("- Wave " + wave.wave + ": " + (wave.tasks.length ? wave.tasks.join(", ") : "—"));
  }
  lines.push("");
  lines.push("## Workers");
  for (const worker of report.workers) {
    lines.push("### Worker " + worker.worker + " (load " + worker.load + ")");
    if (!worker.tasks.length) {
      lines.push("- idle");
      continue;
    }
    for (const task of worker.tasks) {
      const serial = task.serialAfter.length ? "; serial after " + task.serialAfter.join(", ") : "";
      lines.push("- " + task.id + " [" + task.size + ", " + task.start + "–" + task.finish + ", paths " + task.source + "]: " + task.title + serial);
      if (task.paths.length) lines.push("  paths: " + task.paths.join(", "));
    }
  }
  lines.push("");
  lines.push("## Conflicts");
  if (!report.conflicts.length) lines.push("- none");
  for (const conflict of report.conflicts) {
    lines.push("- " + conflict.a + " / " + conflict.b + " (" + conflict.kind + ": " + conflict.detail + ") -> " + conflict.serialized);
  }
  lines.push("");
  lines.push("## Excluded / waiting");
  if (!report.excluded.length && !report.blocked.length) lines.push("- none");
  for (const entry of report.excluded) lines.push("- " + entry.id + ": " + entry.reason);
  for (const entry of report.blocked) lines.push("- " + entry.id + ": " + entry.reason);
  lines.push("");
  lines.push("## Critical path");
  lines.push("- " + (report.criticalPath.length ? report.criticalPath.join(" -> ") : "—"));
  lines.push("");
  lines.push("## Checks");
  if (report.checks.length) for (const check of report.checks) lines.push("- " + check);
  else lines.push("- No explicit checks in plan; run each spec's narrow DoD checks per slice and the union once after integration.");
  lines.push("");
  lines.push("## Recommendation");
  lines.push("- " + report.recommendation + ": " + report.recommendationReason);
  if (report.warnings.length) {
    lines.push("");
    lines.push("## Warnings");
    for (const warning of report.warnings) lines.push("- " + warning);
  }
  return lines.join("\n");
}

function main() {
  let options;
  try {
    options = parseArgs(process.argv.slice(2));
  } catch (error) {
    console.error("plan-workers: " + error.message);
    return 1;
  }
  if (options.help) {
    usage();
    return 0;
  }
  const result = buildReport(options);
  if (result.fatal && result.fatal.length) {
    for (const message of result.fatal) console.error("plan-workers: " + message);
    return 1;
  }
  if (options.json) console.log(JSON.stringify(result.report, null, 2));
  else console.log(renderMarkdown(result.report));
  if (options.strict && result.warnings.length) return 2;
  return 0;
}

process.exitCode = main();
