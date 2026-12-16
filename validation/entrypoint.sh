#!/usr/bin/env bash
# Re-verify the installed skill set on every container start, so a stale or
# partially mounted image fails loudly instead of silently.
set -euo pipefail

node /opt/agent-skills/validation/verify-install.mjs \
  --skills "${MOCK_PROJECT}/${SKILLS_DIR}" \
  --manifest /opt/agent-skills/skills-manifest.json

exec "$@"
