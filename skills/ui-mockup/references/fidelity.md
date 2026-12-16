# Fidelity levels

All three levels live in the design directory and share the same header: title,
linked item or spec, platform, status (draft, reviewed, superseded) and reviewer.
List the open questions the artifact answers at the top.

## Flow

Answers: what screens exist, how a person moves between them, what each one
must show. It is the only level that is genuinely platform-neutral.

Must contain:

- screen table: name, purpose, entry points, exit points
- transition table: from → to, trigger (tap, back, deep link, system event)
- the states each screen knows about, at least default, empty and error
- out-of-scope list: what this flow deliberately does not cover
- diagram: a simple `flowchart` or ASCII boxes, no more than ten screens

Review questions:

- Can every screen be reached, and is there a way back from each one?
- Is any screen doing two jobs that should be two screens?
- Which state is missing from the diagram?
- Does the flow match the spec's non-goals?

Stop here when navigation or scope is the open question.

## Screen

Answers: what one screen looks like, what it shows in each state, and what a
person can do on it.

Must contain:

- the frame: device or viewport, orientation and breakpoints that matter
- layout regions in reading order: header, content, actions, navigation
- realistic synthetic content, including one long and one short case
- state set: default, empty, loading, error, disabled, plus request-specific
  states such as offline, permission denied or partial data
- per-state content: what is visible, what is enabled, what is announced
- interaction notes: what each control does, including where it navigates
- accessibility annotations: label, role, focus order, hit target, contrast,
  text scaling
- open questions the screen still does not answer

Review questions:

- Does each state fit without layout shift or truncation?
- Is there one primary action per screen, and is it clear?
- Can the same information be understood without colour or motion?
- Does the content survive text scaling and the longest supported translation?
- What happens while a request is in flight, and what happens when it fails?

Stop here when layout, hierarchy, content or states are the open question.

## Motion

Answers: how a state change feels and how long it takes.

Must contain everything in a screen mockup, plus:

- motion contract table: interaction, trigger, property, from → to, duration
  token, easing token, reduced-motion behaviour
- interruption rules: what happens when the state changes mid-animation
- what is deliberately not animated
- the reduced-motion variant for each entry

Review questions:

- Does the motion explain a change of state, or only decorate it?
- Is any information available only through motion?
- Does the transition survive interruption and rapid repetition?
- Is there a reduced-motion path that keeps every piece of information?

Details and tokens: [motion.md](motion.md).

## Choosing the lowest level that works

| Open question | Level |
| --- | --- |
| Which screens do we need? | flow |
| How does the user get from A to B? | flow |
| What goes on this screen? | screen |
| What does it look like when empty or broken? | screen |
| How should this drawer open? | motion |
| How long should the save confirmation stay? | motion |

If a request asks for a screen but the flow is unclear, produce the flow first
and say why. Two cheap iterations beat one expensive guess.
