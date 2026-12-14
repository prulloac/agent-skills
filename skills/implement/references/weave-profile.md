# Weave profile for implementation (Go / TDD)

Harvested from the retired Weave `tdd-coder`. The base `implement` skill and
`test` skill remain authoritative; `weave/AGENTS.md` owns the exact gate list.

## Red → green

Write the failing test in the package that owns the behavior:

| Surface | Test location |
| --- | --- |
| contract | `contract/v1/types_test.go` |
| parser, links, cache | `engine/okf/*_test.go` |
| bundle/graph/search goldens | `engine/conformance_test.go` |
| ranking and calibration | `engine/search/*_test.go` |
| CLI envelopes and exit codes | `cmd/weave/main_test.go` |

Run `go test ./<package> -run <Feature>` and confirm failure for the intended
reason before editing implementation code.

## Dependency direction

```text
contract -> okf/graph -> search/nav -> operations -> cmd/weave
```

Do not add UI, HTTP, Astro, Preact or Playwright dependencies to the engine.

## Verification

```sh
go test ./...
go test -race ./...
go vet ./...
gofmt -l cmd contract engine
go run ./cmd/docs-lint
./scripts/verify.sh
```

Ranking changes must pass `TestCalibration` and must not lower the committed
baseline. Reuse the existing harness and golden fixtures; do not invent a
parallel test tree.
