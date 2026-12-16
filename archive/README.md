# Archive

Retired skills live here by upstream source (`archive/agent-skills/`,
`archive/knowledge/`). Each folder keeps its original files and a `RETIRED.md`
redirect.

This directory is **outside `skills/`**, so Agent Plugins clients never discover
its `SKILL.md` files. It is excluded from validation, the generated README table
and Markdown lint. Do not add active skills here.

Redirects are also recorded in `skills-manifest.json` under `redirects` and in the
retired skill's manifest entry. The active replacement lives in `skills/<id>/`.
