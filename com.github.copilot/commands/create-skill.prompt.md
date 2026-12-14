---
description: Create and validate a new agent skill
argument-hint: Describe the skill you want to create
---
Help me create a new agent skill based on this description: ${input:description}

Follow the instructions and workflows defined in these reference files:

1. **Skill creation:** Follow `CONTRIBUTING.md` and create the skill in `skills/<name>/` per the Agent Skills specification.
2. **Cross-reference validation:** use the `markdown-crossref-validator` skill
3. **General validation:** use the `skill-validator` skill

Once the skill is created and validated, provide a table-like summary of the validation results.
