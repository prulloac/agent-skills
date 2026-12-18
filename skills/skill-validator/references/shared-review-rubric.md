# Shared review rubric (skills and agent prompts)

Both `skill-validator` and `system-prompt-validator` use these shared dimensions;
artifact-specific checks remain in their own skills.

| Dimension | Skill check | Prompt check | Blocking when |
| --- | --- | --- | --- |
| Objective / trigger clarity | trigger-first description, clear scope/boundary | objective and requested behavior stated clearly | an agent cannot tell when to act or what done means |
| Structure | frontmatter, required sections, references exist | required policy sections present for the selected host profile | required structure/section is missing |
| Holds together | steps, guardrails, handoffs agree; no duplicate owner | instructions do not contradict each other or the host policy | contradiction changes behavior or violates policy |
| Duplication / weight | no duplicated rubrics or dead references; reasonable weight | no repeated intentions or redundant policy blocks | duplication hides the source of truth or exceeds the agreed budget |
| Links / resources | local links/assets/scripts resolve; OKF handling checked | internal prompt links/anchors resolve | a referenced file/section does not exist |
| Isolation / dependencies | self-contained, host files in `metadata.requires`, cross-skill handoffs named | prompt stands alone or states required context/profile | undeclared dependency or missing owner artifact |
| Safety | secrets/credentials absent; destructive/network actions gated | secrets/unsafe permissions/injection patterns absent | secret, unsafe action, or missing approval gate |
| Evals / evidence | static/trigger/behavioral evidence declared per skill | validation evidence or manual review recorded | claiming validation without evidence |
| Output example | concrete report/artifact example | concrete compliant prompt example | no example where output format matters |

Findings use the shared audit fields: finding, gate (`FAIL`/`warn`/`info`),
evidence (`file:line`), owner/next skill, proposed fix, skipped risk.
