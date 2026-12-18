# Usability / UAT sessions

Use usability testing when a built-software task cannot be judged from a static
spec, code review or technical UI check alone. `ui-verify` owns screen/state/
accessibility technical checks; this reference covers task-based sessions.

## Before a session

- State the decision the session informs and its owner.
- Record session approval, consent version/scope/date, storage location, access
  roles, retention/deletion date, withdrawal path and small-sample suppression
  rule using the `user-research` artifact.
- Recruit for role/segment relevant to the task, including assistive-technology
  participants where the decision affects them. Never invent participants.
- Prepare neutral task prompts and success criteria before observing; do not
  lead participants toward the intended design.

## Session evidence table

| ID | Segment / assistive-tech setup | Task | Success | Time on task | Errors / help-seeking | Severity | Observation |
| --- | --- | --- | --- | --- | --- | --- | --- |

Label findings `observed`, `stated` or `inferred`; keep only de-identified
observations and never raw recordings, credentials, personal data or captured
screens with personal content in the repository.

## Metrics and interpretation

- **Task success**: completed without facilitator rescue; record partial or
  failed separately.
- **Time on task**: report range/median with sample size; do not compare tiny
  samples as statistical proof.
- **Errors/help-seeking**: count task blockers, wrong turns and assistance
  requested; explain whether the participant recovered.
- **Severity**: rate impact on task completion and workaround cost, not tone.

## Assistive-technology and inclusion

When relevant, run at least one task with a screen reader, high-contrast theme,
keyboard-only or switch access, enlarged text/font scale, and reduced motion.
Record the exact assistive-tech setup/version as an observation condition, not
as a pass/fail technical assertion. Route technical defects to `ui-verify` /
`bug`; task-flow confusion to `ui-mockup` / `user-docs` / `spec`.

## Synthesis and handoff

Write findings with frequency, confidence and contradictions visible; state
sample bias, missing segments and what cannot be inferred. Hand task failures to
`bug` or `backlog`, contract mismatches to `spec`, design questions to
`ui-mockup`/`ui-verify`, and task-oriented guide gaps to `user-docs`. Record
manual UAT observations in the `dod` verification record; a small session is
evidence for discovery, not proof of universal success.
