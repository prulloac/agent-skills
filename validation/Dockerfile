# syntax=docker/dockerfile:1.7
#
# Isolated validation image: this plugin's skills, installed into a throwaway
# mock consumer repository, plus the static conformance audit. Repository
# tooling only — it is not part of the Agent Plugins package and nothing in
# `skills/` references it.
#
# Build from the repository root:
#   docker build -f validation/Dockerfile -t agent-skills-validation .
# Run:
#   docker run --rm -it agent-skills-validation
#
# The skills are installed with the same sync script a real consumer would use.

ARG NODE_VERSION=22

# --- stage 1: prove the package is valid and self-consistent ---------------
FROM node:${NODE_VERSION}-bookworm-slim AS package
WORKDIR /opt/agent-skills

COPY package.json plugin.json mcp.json skills-manifest.json README.md ./
COPY scripts ./scripts
COPY skills ./skills
COPY archive ./archive
COPY validation ./validation

# No dependencies are installed: the validators and the audit use Node
# built-ins only. The audit fails the build if a skill's instructions no longer
# match the consumer layout or the catalogue contradicts itself.
RUN npm run check \
 && node validation/audit-skills.mjs --plugin /opt/agent-skills --consumer /opt/agent-skills/validation/mock-project --strict

# --- stage 2: mock consumer with the skills installed ----------------------
FROM node:${NODE_VERSION}-bookworm-slim AS validation

ARG SKILLS_DIR=.opencode/skills
ENV MOCK_PROJECT=/workspace/mock-project
ENV SKILLS_DIR=${SKILLS_DIR}

RUN apt-get update \
 && apt-get install -y --no-install-recommends bash ca-certificates git jq \
 && rm -rf /var/lib/apt/lists/*

WORKDIR ${MOCK_PROJECT}

COPY --from=package /opt/agent-skills /opt/agent-skills
COPY validation/mock-project ./
COPY validation/entrypoint.sh /usr/local/bin/entrypoint.sh

RUN chmod +x /usr/local/bin/entrypoint.sh \
 && node /opt/agent-skills/scripts/sync-skills.mjs --target "${MOCK_PROJECT}/${SKILLS_DIR}" \
 && node /opt/agent-skills/validation/verify-install.mjs \
      --skills "${MOCK_PROJECT}/${SKILLS_DIR}" \
      --manifest /opt/agent-skills/skills-manifest.json \
 && test -f "${MOCK_PROJECT}/package.json" \
 && test -f "${MOCK_PROJECT}/AGENTS.md" \
 && npm run verify \
 && node /opt/agent-skills/validation/audit-skills.mjs --consumer "${MOCK_PROJECT}" --strict

ENTRYPOINT ["/usr/local/bin/entrypoint.sh"]
CMD ["bash"]
