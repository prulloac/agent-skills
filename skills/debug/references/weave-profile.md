# Weave profile for debugging

Harvested from the retired Weave `systematic-debugging`. Navi's `debug` skill
remains authoritative; this profile lists Weave-specific first checks.

When a Go test, build, contract export or CLI process test fails:

1. **Root cause first** — read the exact failure output, stack trace, golden diff
   or exit code; form one hypothesis. Do not edit code yet.
2. **Isolate**:
   ```sh
   go test ./engine/search -run TestCalibration -v
   go test ./cmd/weave -run TestSearch -v
   ```
3. **Minimal fix** — change the smallest thing that explains every symptom; never
   weaken a test or the calibration baseline.
4. **Regression verification**:
   ```sh
   go test ./...
   go test -race ./...
   ./scripts/verify.sh
   ```

Use `go run ./cmd/docs-lint` for docs-link failures, and check
`internal/archcheck` when an import-direction failure appears.
