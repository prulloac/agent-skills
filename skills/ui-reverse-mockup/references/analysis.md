# Analyzing the as-is UI

Keep what exists separate from what might change. A reviewer must be able to
read the current screen without confusing it with a proposal.

## Observation record

For each claim about the current UI, state the evidence kind:

| Kind | Meaning |
| --- | --- |
| `observed` | seen on the running target at the recorded device, theme and scale |
| `inferred` | derived from source, tokens, a related state or another viewport |
| `unknown` | not captured; say what would be needed |

Also record whether the claim is about layout, content, state, interaction or
accessibility. A claim without a kind is not ready to review.

## Discrepancy log

List every mismatch between current reality and the repository's stated intent:

| Where | Source or spec says | Built UI does | Evidence |
| --- | --- | --- | --- |
| REPLACE | REPLACE | REPLACE | observed or inferred, with capture context |

This includes source/runtime drift, an accepted ADR or spec entry contradicted by
the screen, unreachable states, missing loading/error handling and stale labels.
Do not fix these in the as-is artifact and do not silently update a spec; raise
the conflict to the owner.

## Candidate changes

Write candidate changes only when the request asks what to update. Keep each one
small enough to accept or reject on its own:

- **Observation**: the current behaviour that motivates the change, linked to
  the as-is section that documents it.
- **Problem**: who is affected and why it matters.
- **Options**: at least one alternative, including "leave as is", with the
  trade-off of each.
- **Impact**: screens, states, accessibility, platform conventions and tests
  that would be touched.
- **Decision needed**: the question for the reviewer and who should answer it.
- **Fidelity next step**: whether `ui-mockup` should render a flow, screen or
  motion artifact for the chosen option.

Do not implement, do not pick an option on the reviewer's behalf and do not
let a candidate change contaminate the as-is description above it.

## Review questions

- Can a reviewer reconstruct each screen state from the artifact without
  opening the app?
- Is every `observed` claim traceable to a target, theme, scale and state?
- Are all unobserved states and unchecked accessibility items marked?
- Do the candidate changes name a decision and an owner, or are they wishes?
- Does the artifact avoid customer data, secrets and captured personal screens?

## Handoff

- Chosen update: `ui-mockup` produces the to-be artifact from the decision and
  this baseline.
- Verification: `ui-verify` derives the check matrix from the target mockup and
  the Definition of Done; the as-is artifact is not verification evidence.
- Contradicted spec or ADR: report it to the owning skill for that artifact
  instead of rewriting it here.
