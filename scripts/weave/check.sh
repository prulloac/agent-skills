#!/usr/bin/env bash
set -euo pipefail

root="$(cd "$(dirname "$0")/../.." && pwd)"
cd "$root"

node scripts/validate-plugin.mjs
node scripts/validate-skills.mjs
node scripts/render-skills-table.mjs --check
bash -n scripts/weave/install.sh

if command -v npx >/dev/null 2>&1; then
  npx --yes markdownlint-cli2 "README.md" "CONTRIBUTING.md" "AGENTS.md" "MIGRATION.md" "CHANGELOG.md" "com.github.copilot/**/*.md"
else
  echo "warning: npx not found; skipped Markdown lint" >&2
fi

echo "CHECK_OK"
