---
name: skill-validator
description: Use when validating an agent skill for correctness, readability, workflow clarity, security and declared dependencies, or when checking that it loads independently without undeclared cross-skill assumptions.
metadata:
  version: "1.0.0"
---

# Skill Validator

## When to use this skill

Use this skill when you need to validate an agent skill folder, checking its structure, content, and adherence to best practices. This includes verifying frontmatter, readability, workflow definitions, validation steps, cross-references, and isolation from other skills.

## Automated checks vs manual review

The bundled scripts are the automated gate: `validator.py <skill-dir>` runs
structure, security, and eval checks; `quick_validate.py <skill-dir>` checks
structure; `run_security_checks.py <skill-dir>` scans a skill directory;
`security_audit.py <SKILL.md>` scans one SKILL.md file. The remaining steps in
this checklist are **manual editorial review** unless a script reports on them.

If the host repository has its own validator or validator command (for example
`npm run validate`), run that first as the canonical repository-conformance
gate; this skill's scripts do not replace it. `metadata.requires` is a
host-repo artifact/command declaration, not a list of skill IDs; cross-skill
dependencies are declared by naming the skill explicitly in the body.

## Validation steps

1. **Read the skill folder structure**: Ensure the folder contains a `SKILL.md` file. Check for optional subdirectories like `scripts/`, `references/`, `assets/`, but note that the skill must work in isolation without relying on other skills.

2. **Validate frontmatter**:

   - The `SKILL.md` file must start with YAML frontmatter containing at least `name` (short identifier) and `description` (clear indication of when to use the skill).
   - The directory name must equal the frontmatter `name`, using lowercase letters, numbers and hyphens (Agent Skills specification).
   - The description must be clear enough for agents to determine relevance without ambiguity.
   - The description should include either "When to use" or "Use this skill when" to clearly indicate applicability. If this phrasing is missing, it can lead to confusion about when the skill should be applied. To fix this, ensure the description contains a clear statement of the conditions or scenarios in which the skill is relevant, using one of the recommended phrases for clarity.

3. **Check cross-references**: Parse the markdown content for links and references. Ensure internal links (e.g., to headings) point to existing sections. For file references, verify they exist within the skill's directory.

4. **Assess readability and conciseness**:

   - Instructions should use clear, concise language.
   - Avoid overly verbose explanations; aim for direct, actionable content.
   - Check for grammar, spelling, and logical flow.

5. **Verify clear workflow definitions**:

   - The skill should provide step-by-step instructions for performing the task.
   - Workflows must be unambiguous, with clear prerequisites, steps, and expected outcomes.

6. **Check for validation steps**:

   - The skill must include steps at the end to validate that it was correctly executed (e.g., verify output, check for side effects).
   - This ensures the skill can confirm success or failure.

7. **Detect hallucinations**:

   - Ensure instructions do not assume or reference non-existent tools, libraries, or capabilities.
   - All referenced tools or methods must be realistic and available in standard environments.

8. **Confirm isolation and declared dependencies**:

   - The skill must load on its own and bundle its own assets, scripts and references.
   - `metadata.requires` declares **host-repo files or commands** the skill needs (for example `docs/BACKLOG.md` or `AGENTS.md`), not skill IDs. Confirm each declared entry is a real host artifact or command.
   - Cross-skill handoffs are named explicitly in the skill body (for example “hand the fix to `implement`”) and the referenced skill exists in the catalogue or target workspace. Undeclared cross-skill assumptions are failures; a skill must not silently depend on another skill's artifact format or owner.
   - Cross-skill dependencies are part of the catalogue contract and are validated, not banned.

9. **Detect duplicate content**:

   - Scan all files (SKILL.md and supporting files) for overlapping or duplicate sections/instructions.
   - Check for repeated explanations, examples, or workflows across multiple files.
   - Identify content that could be consolidated or cross-referenced more efficiently.
   - Flag redundant subsections within the same file (e.g., repeated step descriptions).
   - Duplicates waste token budget and confuse users; consolidate where possible.

10. **Estimate token cost (skill weight)**:

   - Calculate approximate token count for the entire skill (SKILL.md + references + assets)
   - Consider all text content, code examples, and documentation
   - Categorize the skill's "weight" based on token consumption:
     - **Lightweight** (\< 2,000 tokens): Simple, focused skills
     - **Small** (2,000-4,000 tokens): Moderate skills with examples
     - **Medium** (4,000-8,000 tokens): Comprehensive skills with multiple sections
     - **Large** (8,000-15,000 tokens): Extensive skills with many examples
     - **Heavy** (15,000-25,000 tokens): Very comprehensive skills
     - **Overweight** (> 25,000 tokens): Potentially too large; consider splitting
   - Include weight in validation report for context awareness

11. **Security audit** ⭐ NEW:

   - Run the security validation module to check for common security vulnerabilities
   - Check for untrusted data sources (version control, subprocess calls, files, remote APIs, external input)
   - Verify all untrusted data is properly sanitized before use
   - Identify high-privilege operations and verify they have user confirmation
   - Detect injection attack vulnerabilities (prompt, shell, database, code)
   - Verify error handling is comprehensive and doesn't leak sensitive data
   - Confirm secrets/credentials are not hardcoded and .env is documented
   - The security module will flag potential issues for remediation
   - **Tools**: Run `validator.py <skill-dir>` for the unified structure/security/evals check, or `run_security_checks.py <skill-dir>` for a directory-level security scan. Use `security_audit.py <SKILL.md>` only when you want to scan one SKILL.md file. Reports categorize findings by severity (Critical 🚨, Warning ⚠️, Info ℹ️; security output may label High/Medium priority); map Critical/High to `FAIL`, Medium/Warning to `warn`, and Info to `info` in the shared audit report vocabulary.
   - **Details**: See `references/SECURITY_AUDIT_GUIDE.md` for security check patterns

12. **Summarize and validate execution**:

   - After completing all checks, provide a concise summary of the validation results, confirming the skill's status (valid or invalid), listing any issues, and suggesting fixes. Where an issue is a finding, include the shared fields: finding, gate (`FAIL`/`warn`/`info`), evidence (`file:line`), owner/next skill, proposed fix, skipped risk.
   - Categorize issues by severity (Critical 🚨, Warning ⚠️, Info ℹ️) and group them accordingly.
   - Include the skill's weight classification and token estimate.
   - If issues are found, include examples and suggestions for fixes. If no issues, confirm validity with a positive note.
   - This step ensures the validation process itself was correctly executed and provides closure.

13. **Check for user information presentation examples**:

   - If the skill involves displaying or outputting information to the user (e.g., validation results, reports, or checklists), IT IS MANDATORY for it to include concrete examples of output formats.
   - Specify sample outputs, such as validation summaries with categorized issues (Critical 🚨, Warning ⚠️, Info ℹ️), checklists, or formatted messages.
   - This sets clear expectations and improves user experience by demonstrating the exact presentation style.

14. **Validate security audit report** (automated; use `validator.py <skill-dir>` or `run_security_checks.py <skill-dir>` for directory-level checks, `security_audit.py <SKILL.md>` for one file):

   - The security audit script generates a detailed report with security findings
   - Review any flagged issues and ensure they are addressed
   - Critical issues (🚨) must be resolved before the skill is approved
   - Warnings (⚠️) should be reviewed and justified if not addressed
   - Info items (ℹ️) are recommendations for future improvements

## Examples

### When issues are found:

🚨 **Critical Issues:**

- Missing required frontmatter (e.g., no `name` field): Fix by adding the missing field to the YAML frontmatter.

⚠️ **Warnings:**

- Unclear description: Improve by making it more specific about when to use the skill.
- Duplicate instructions detected in SKILL.md and references/workflow.md: Consolidate by moving to one location and cross-referencing.

ℹ️ **Info:**

- Minor readability suggestions: Consider shortening verbose sections for conciseness.
- Skill weight: Medium (6,500 tokens) - Consider breaking into smaller, focused skills if it grows beyond 8,000 tokens.

### When no issues are found:

✅ **No issues found.** The skill is valid and ready for use.

- Skill weight: Lightweight (1,200 tokens) - Efficient for loading and execution.

## Duplicate Content Detection

### Detection Strategy

1. **Identify sections**: Extract all major sections (headers) from SKILL.md and all supporting files
1. **Extract content blocks**: For each section, identify paragraphs, lists, code blocks, and examples
1. **Semantic comparison**: Compare content blocks across files for:
   - Exact duplicates (word-for-word matches)
   - Near-duplicates (same concept, slightly different wording, > 80% similarity)
   - Partial duplicates (repeated phrases or examples within a file)
1. **Context analysis**: Determine if duplication serves a purpose or is redundant
1. **Report findings**: List all duplicates with file locations and consolidation suggestions

### Common Duplication Patterns to Flag

| Pattern                  | Example                                                              | Action                                   |
| ------------------------ | -------------------------------------------------------------------- | ---------------------------------------- |
| Repeated workflow steps  | Step description appears in both SKILL.md and references/workflow.md | Consolidate; cross-reference             |
| Duplicate examples       | Same code example shown in multiple sections                         | Keep in one place; reference from others |
| Overlapping explanations | Same concept explained twice with different wording                  | Merge explanations; remove redundancy    |
| Repeated guidelines      | Same best practices listed in two sections                           | Single source of truth; reference        |
| Tool descriptions        | Same tool explained in multiple files                                | Define once; reference elsewhere         |

## Token Cost Estimation

### Token Calculation Method

1. **Estimate word count**: Count all words across all skill files
1. **Apply conversion ratio**: Use ~1.3 tokens per word for English text (average for LLM tokenization)
1. **Add overhead**: Account for:
   - YAML frontmatter (50 tokens base)
   - Markdown formatting overhead (+10% of content tokens)
   - Code blocks (count as 1.0 tokens per word due to tokenization patterns)
1. **Total calculation**:
   ```
   Total Tokens = (SKILL.md words × 1.3) + (Reference files words × 1.3) +
                  (Code blocks words × 1.0) + (Formatting overhead 10%) + 50
   ```

### Weight Classification

| Weight         | Token Range   | Description                        | Agent Impact                        |
| -------------- | ------------- | ---------------------------------- | ----------------------------------- |
| 🟢 Lightweight | \< 2,000      | Simple, focused skill              | Minimal context usage; fast loading |
| 🟢 Small       | 2,000-4,000   | Moderate skill with examples       | Low context overhead; responsive    |
| 🟡 Medium      | 4,000-8,000   | Comprehensive skill                | Balanced context usage; standard    |
| 🟠 Large       | 8,000-15,000  | Extensive skill with many examples | Significant context usage           |
| 🔴 Heavy       | 15,000-25,000 | Very comprehensive skill           | High context consumption            |
| 🔴 Overweight  | > 25,000      | Too large; consider splitting      | Problematic for context limits      |

### Weight Assessment Examples

**Example 1: Lightweight Skill (1,200 tokens)**

- Simple workflow: 3-4 steps
- Minimal supporting files
- Few examples (1-2)
- Limited configuration options

**Example 2: Medium Skill (6,500 tokens)**

- Comprehensive workflow: 6-8 steps
- 2-3 reference files
- Multiple examples (4-6)
- Detailed configuration guide
- Best practices section

**Example 3: Heavy Skill (18,000 tokens)**

- Complex multi-phase workflow: 10+ steps
- 4-5 reference files with extensive content
- Many examples (8+) with detailed output
- Comprehensive configuration guide
- Multiple use cases and edge cases
- Troubleshooting section
- *Recommendation: Consider splitting into focused sub-skills*

## Output Format Example

### Skill Validation Report

```
═══════════════════════════════════════════════════════════
SKILL VALIDATION REPORT
═══════════════════════════════════════════════════════════

Skill: custom-agent-creator
Validation Date: 2024-02-21

───────────────────────────────────────────────────────────
GENERAL INFORMATION
───────────────────────────────────────────────────────────

Status: ✅ VALID
Skill Weight: 🟡 Medium (6,800 tokens)
Files Analyzed: 4
  - SKILL.md (3,200 tokens)
  - references/copilot-agents.md (1,500 tokens)
  - references/opencode-agents.md (1,400 tokens)
  - assets/ (2 templates, 700 tokens)

───────────────────────────────────────────────────────────
VALIDATION RESULTS
───────────────────────────────────────────────────────────

✅ Frontmatter: Valid
✅ Cross-References: All valid (3 internal, 2 file refs)
✅ Readability: Clear and concise
✅ Workflow: Well-defined (6 steps)
✅ Validation Steps: Comprehensive (5 categories)
✅ No Hallucinations: All tools/libraries verified
✅ Isolation: Self-contained (no skill dependencies)
✅ User Examples: 4 concrete examples with output
⚠️ Duplicate Content: 1 minor (see below)

───────────────────────────────────────────────────────────
DUPLICATE CONTENT DETECTED
───────────────────────────────────────────────────────────

⚠️ WARNING: Overlapping tool descriptions found

Location 1: SKILL.md, line 47 (OpenCode tools section)
Location 2: references/opencode-agents.md, line 282 (tools config section)

Issue: "Tool permissions are boolean or ask/allow/deny"
       described in both locations with 85% similarity

Recommendation: Keep in SKILL.md (main reference), add cross-link
              in references file for clarity

───────────────────────────────────────────────────────────
WEIGHT ANALYSIS
───────────────────────────────────────────────────────────

Total Content: 6,800 tokens
Content Distribution:
  - Instructions: 35% (2,380 tokens)
  - Examples: 40% (2,720 tokens)
  - References: 20% (1,360 tokens)
  - Formatting: 5% (340 tokens)

Classification: 🟡 MEDIUM
Impact: Balanced context usage; suitable for most use cases
Recommendation: Current size is optimal. No splitting needed.

If future expansion needed, consider:
- Moving Copilot agent examples to separate skill
- Creating OpenCode-specific variant
- Extracting template examples to assets folder

───────────────────────────────────────────────────────────
ISSUES SUMMARY
───────────────────────────────────────────────────────────

🚨 Critical Issues: 0
⚠️ Warnings: 1 (duplicate content - minor)
ℹ️ Info: 0

───────────────────────────────────────────────────────────
CONCLUSION
───────────────────────────────────────────────────────────

Status: ✅ APPROVED FOR PRODUCTION

The skill is well-structured, comprehensive, and ready for use.
Recommend addressing the minor duplicate content warning in the
next maintenance cycle for optimization.

═══════════════════════════════════════════════════════════
```

## Security Audit Module

The skill-validator now includes a built-in security audit module (`scripts/security_audit.py`) that checks for common security vulnerabilities. This module implements six comprehensive validation rules:

### Security Rules

**Rule 1: Untrusted Data Detection**

- Identifies external data sources (version control, subprocess calls, files, remote APIs, external input)
- Flags sources that need sanitization
- Severity: HIGH (CRITICAL for version control data and subprocess calls)

**Rule 2: Sanitization Requirement Verification**

- Verifies untrusted data is sanitized before use
- Checks for sanitization functions in the skill code
- Severity: CRITICAL if untrusted data found without sanitization

**Rule 3: High-Privilege Operation Detection**

- Identifies dangerous operations: write/alter operations, remote repository operations, shell execution
- Requires human confirmation for these operations
- Severity: CRITICAL for force operations

**Rule 4: Injection Risk Analysis**

- Detects potential injection attack vulnerabilities: prompt, shell, database, code
- Flags suspicious keywords that indicate attack attempts
- Severity: CRITICAL

**Rule 5: Error Handling Completeness**

- Verifies try/catch blocks for external operations
- Checks for timeout protection
- Ensures no sensitive data in error messages
- Severity: HIGH

**Rule 6: Secrets Protection**

- Detects hardcoded credentials
- Verifies .env and environment variables are documented
- Flags missing secrets protection
- Severity: CRITICAL for hardcoded secrets

### Running Security Audit

```bash
# Unified validator (preferred): skill directory
python3 scripts/validator.py /path/to/skill-dir

# Single-file security scan only
python3 scripts/security_audit.py /path/to/SKILL.md

# Example output
════════════════════════════════════════════════════════════
SECURITY AUDIT REPORT
════════════════════════════════════════════════════════════

Skill: /path/to/SKILL.md
Status: ✅ PASSED

────────────────────────────────────────────────────────────
SUMMARY
────────────────────────────────────────────────────────────
🚨 Critical Issues: 0
⚠️  High Priority: 0
ℹ️  Medium Priority: 0
Total Issues: 0

✅ No security issues detected!
════════════════════════════════════════════════════════════
```

### Integration with Validation Workflow

The security audit is automatically run as **Step 11** of the validation process. Security issues are categorized by severity:

- **🚨 Critical**: Must be fixed before production deployment
- **⚠️ Warning**: Should be reviewed and justified
- **ℹ️ Info**: Recommendations for future improvements

## Tools to use

- File reading and parsing tools to examine `SKILL.md` and associated files.
- Markdown parsing for cross-reference checking and header extraction.
- Text analysis for readability assessment and duplicate detection.
- Token counting for weight estimation (approximate: 1.3 tokens/word).

## Security Considerations

### Data Validation & Sanitization

This skill validates user-provided skill directories and their YAML/markdown content:

- Skill directory paths and file contents are validated and analyzed
- File paths are checked before reading
- YAML parsing errors are caught and reported as validation failures
- Malformed content is reported without modifying the validated skill

### Side effects of validation

Structure and security checks are read-only with respect to the validated skill.
The unified `validator.py` may run eval checks and write temporary result files
under `/tmp`; `run_skill_evals.py` creates a temporary `.agents/skills/<temp>/`
entry in the project root and runs the configured client subprocess to test
triggering, then removes the temporary entry. Run evals only when that side
effect is acceptable, or pass `--skip-evals` for a strictly read-only
structure/security pass. No script pushes, clones, or modifies remote
repositories.

### Comprehensive Error Handling

All validator scripts include defensive error handling:

- File I/O operations wrapped in try/except blocks with specific error messages
- Subprocess calls configured with 30-second timeout protection
- YAML parse errors caught and reported clearly
- Missing or invalid skill paths handled gracefully
- Invalid file permissions or access errors reported to user
- No sensitive skill content included in error messages

## Validator Scripts & References

**Main validator scripts** (in `scripts/`):

- `validator.py` - Unified validator that runs all checks (structure, security, evals)
- `quick_validate.py` - Structure validation for SKILL.md format
- `run_security_checks.py` - Security vulnerability scanning
- `run_skill_evals.py` - Skill trigger effectiveness testing:
  - Tests whether prompts correctly invoke the skill (trigger detection)
  - If skill triggers, validates output against expected results (if specified)
  - Returns pass/fail for both trigger rate and output accuracy
  - Supports multiple runs per query for consistency checking

**Evals format** (`evals/evals.json`):

The evals system checks two things:
1. **Trigger detection**: Does the prompt cause the skill to be invoked?
2. **Output validation** (optional): Does the output match expected results?

```json
{
  "evals": [
    {
      "id": "eval-1",
      "name": "Skill name trigger",
      "prompt": "User query that should trigger this skill",
      "category": "trigger_testing",
      "expected": {
        "contains": ["validation", "report"],
        "contains_any": ["valid", "invalid"],
        "not_contains": ["error", "failed"]
      }
    }
  ]
}
```

**Expected output fields:**
- `contains`: Array of strings that MUST appear in output
- `contains_any`: Array where at least one string must appear
- `not_contains`: Array of strings that must NOT appear
- `regex`: Optional regex pattern the output must match

If no `expected` field is provided, the eval only checks trigger detection.
- `security_audit.py` - Core security detection engine

**Documentation** (in `references/`):

- `VALIDATOR.md` - Complete guide to the validator system with examples
- `SECURITY_AUDIT_GUIDE.md` - Detailed security check patterns and remediation
- `shared-review-rubric.md` - Shared review dimensions used by `skill-validator` and `system-prompt-validator`

**Test data** (in `tests/`):

- `security_test_cases.json` - 11 security test scenarios for validator validation
- **Security audit**: `scripts/security_audit.py` for automated vulnerability scanning (NEW)

## Related Phase 3 handoffs

- Authoring lifecycle/create/split/version/publish/retire → `skill-authoring`; behavioral eval/regression snapshots → `agent-evals`; cross-client packaging/smoke tests → `portability`; capability/sandbox policy → `tool-policy`.
