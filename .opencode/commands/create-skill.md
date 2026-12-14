---
description: Create and validate a new agent skill
agent: general
---
Help me create a new agent skill based on this description: $ARGUMENTS

Follow this workflow:
1. Follow `CONTRIBUTING.md` and the Agent Skills frontmatter rules, and draft the skill in `skills/<name>/`.
2. Once the skill is created, use the **markdown-crossref-validator** skill to check for broken links.
3. Use the **skill-validator** skill to ensure the skill meets all quality standards.
4. Show a table-like summary of the validation results to the user.
