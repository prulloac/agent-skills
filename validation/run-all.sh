#!/usr/bin/env bash
# Build the validation images and run the deterministic checks.
# Add --behavioral to run the agent scenarios too; the default model is a free
# hosted one, so no credential is needed. Override it with MODEL=<provider>/<model>.
set -euo pipefail
cd "$(dirname "$0")/.."

IMAGE=${IMAGE:-agent-skills-validation}
AGENT_IMAGE=${AGENT_IMAGE:-agent-skills-validation-agent}
REPEAT=${REPEAT:-1}
MODEL=${MODEL:-}
BEHAVIORAL=0
for arg in "$@"; do
  case "$arg" in
    --behavioral) BEHAVIORAL=1 ;;
    *) echo "[validation] unknown argument: $arg" >&2; exit 2 ;;
  esac
done

echo "[validation] building ${IMAGE}"
docker build -f validation/Dockerfile -t "${IMAGE}" .

echo "[validation] static conformance audit"
docker run --rm "${IMAGE}" \
  node /opt/agent-skills/validation/audit-skills.mjs \
  --consumer /workspace/mock-project --strict

if [ "${BEHAVIORAL}" -eq 1 ]; then
  echo "[validation] building ${AGENT_IMAGE}"
  docker build -f validation/Dockerfile.agent \
    --build-arg BASE_IMAGE="${IMAGE}" \
    -t "${AGENT_IMAGE}" .

  mounts=()
  if [ -d "${HOME}/.local/share/opencode" ]; then
    mounts+=(-v "${HOME}/.local/share/opencode:/root/.local/share/opencode")
  fi
  if [ -d "${HOME}/.config/opencode" ]; then
    mounts+=(-v "${HOME}/.config/opencode:/root/.config/opencode:ro")
  fi

  mkdir -p validation/reports
  mounts+=(-v "$(pwd)/validation/reports:/opt/agent-skills/validation/reports")

  model_args=()
  if [ -n "${MODEL}" ]; then
    model_args=(--model "${MODEL}")
  fi

  echo "[validation] behavioural scenarios"
  docker run --rm ${mounts[@]+"${mounts[@]}"} "${AGENT_IMAGE}" \
    node /opt/agent-skills/validation/run-scenario.mjs \
    --consumer /workspace/mock-project --all --repeat "${REPEAT}" \
    ${model_args[@]+"${model_args[@]}"}
fi
