---
name: feature-summary
description: Use when preparing a user-facing summary or catalogue for a completed feature — writes docs/features/<feature-name>/summary.md describing capabilities, value, implementation, limitations and non-commitment future proposals; consumes spec, dod and backlog and does not replace the contract.
metadata:
  version: "1.0.0"
---

# Feature Summary Skill

**Answers the question: How do we DOCUMENT and COMMUNICATE a feature to stakeholders, users, and developers?**

This skill focuses on **feature documentation and communication**, turning completed contracts and verification evidence into accessible summaries for multiple audiences.

## When to Use

Use this skill when you have a **completed feature** and need to:
- Create comprehensive user-facing documentation
- Build a feature catalog or knowledge base
- Document business features for stakeholder communication
- Explain technical implementation to developers
- Document current capabilities, limitations and non-commitment future proposals
- Classify features by type (core, customization, performance, accessibility, UX)

**Key indicator**: You're asking "How do we document and communicate this feature?" or "What should users know about this capability?"

**Works best with**: `spec` (the plan of record and contract) and `dod` (verification evidence). Feature work in a spec-driven repo is owned by `backlog`, `spec`, `implement` and `dod`; this skill handles the user-facing documentation layer.

## When NOT to Use

- You only have a feature idea/spec and need the contract → use `spec` first
- You need to sequence or dispatch implementation work → use `backlog` and `parallel`
- You need verification evidence or live status → use `dod` and `backlog`

## Prerequisites

Recommended (but not strictly required):

1. **Verified feature** — the accepted `spec`, `dod` evidence and completed implementation.
2. **Queue status** — the `backlog` row/status and `release` version when the feature shipped.
3. **Audience understanding** — who will read this documentation and what they need.

## Inputs

- **Feature spec and verification evidence** (required for a completed feature)
- **Backlog/release status** (when cited): the backlog owns status; `release` owns version/changelog
- **Reviewed design index/mockup** (for UI capabilities, when present)
- **Source code access** (optional but helpful): for accurate implementation details
- **Usage examples** (optional): for user documentation
- **Future proposals** (optional): label as non-commitments and route them to `backlog`; do not invent roadmap dates

## Directory Structure

All feature-summary output must follow this structure:

```
docs/features/[feature-name]/
├── summary.md                (created by this skill — PRIMARY OUTPUT)
├── configuration.md          (optional — created by this skill)
└── reference.md              (optional — created by this skill)

Spec-driven repos keep the contract in `docs/specs/NN-*.md` and evidence in
`docs/verification/` records; do not duplicate those artifacts here.
```

## Outputs

**MANDATORY FILE ORGANIZATION**: All feature documentation must be in `docs/features/<feature-name>/` subdirectory.

When this skill completes, it creates:

1. **Primary Output: Feature Summary** (`docs/features/[feature-name]/summary.md`)
   - Comprehensive feature documentation
   - 150-250 lines covering all major aspects
   - Serves multiple audiences (users, developers, stakeholders)
   - Includes feature type classification
   - **Example**: `docs/features/<feature-name>/summary.md`

2. **Optional: Configuration Reference** (`docs/features/[feature-name]/configuration.md`)
   - Detailed configuration options and examples
   - For features with significant customization
   
3. **Optional: Reference Guide** (`docs/features/[feature-name]/reference.md`)
   - Technical implementation details for developers
   - Architecture decisions and patterns
   
4. **Supporting Structure**:
   - the host repo's plan of record (`docs/specs/NN-*.md` in spec-driven repos) — owned by `spec`
   - the `docs/verification/` record for the feature — `dod` evidence

## Workflow Overview

The feature summary process transforms a feature concept into comprehensive documentation:

```
Feature Input (Breakdown or Implementation)
    ↓
Analyze Feature Aspects
    ↓
Identify Audiences & Use Cases
    ↓
Classify Feature Type
    ↓
Create Executive Summary
    ↓
Document Configuration & Options
    ↓
Explain Technical Implementation
    ↓
Define Status & Version Info
    ↓
Identify Limitations & Future Enhancements
    ↓
Write Output Files
    ↓
Comprehensive Feature Documentation
```

## Core Workflow

### Phase 1: Analyze Feature Scope

**Input**: Accepted spec, `dod` verification evidence, completed implementation, and reviewed design-index row for UI capabilities

1. **Identify feature aspects**:
   - What does it do? (Core functionality)
   - Why is it valuable? (Business value)
   - How do users interact with it? (User experience)
   - What are the key capabilities? (Feature list)
   - What are the limitations? (Edge cases and constraints)

2. **Extract technical details**:
   - How is it implemented? (Architecture, components)
   - What are the technical requirements? (Dependencies, prerequisites)
   - Where is the code located? (Source file references)
   - What patterns or technologies are used?

3. **Understand current state from owners**:
   - Version/release status from `release`/`backlog` when cited (do not invent dates or versions)
   - When it was introduced (from changelog/backlog when available)
   - What improvements or fixes are recorded in verification/release history
   - Whether the verification evidence supports a production-ready claim

### Phase 2: Classify Feature Type

Assign the feature to one or more categories:

| Category | Description | Examples |
|----------|-------------|----------|
| **Core Functionality** | Essential feature defining the product's primary purpose | the primary workflow, authentication system |
| **Customization** | Allows users to personalize behavior and appearance | Output patterns, color customization |
| **User Experience** | Improves usability, visual integration, and workflow | Theme adaptation, command palette |
| **Accessibility** | Supports users with different abilities and needs | Color options, keyboard shortcuts, ARIA labels |
| **Performance** | Optimizes speed and resource usage | Caching, lazy loading, pagination |
| **Extended Functionality** | Non-essential features that enhance core capability | Advanced filtering, export options |
| **Developer Experience** | Improves developer productivity and experience | Debugging tools, API documentation |

## Output Format

Feature summaries include these key sections (in order):

1. **Feature Header** - Name, overview, status, version, feature type
2. **Business Value** - Why it matters, specific benefits
3. **What It Does** - Core functionality with user experience and examples
4. **Key Features** - Capabilities and extended functionality
5. **Configuration** (if applicable) - Options and examples
6. **Technical Implementation** - Code references and architecture
7. **User Interactions** - Workflows and commands
8. **Status and Future Proposals** - Status sourced from owners, known limitations, and future enhancements labeled as non-commitment proposals routed to `backlog` (no invented roadmap dates)
9. **Related Features** - Cross-references to related features

**For the complete template and detailed guidelines**, see
[`assets/documentation-template.md`](assets/documentation-template.md). Feature
types, quality checks and the workflow are described in `references/`.

## Feature Type Classification

Every feature should be classified with a primary type and optional secondary types. This helps users understand:
- **What is this feature?** (Its purpose)
- **Is it essential?** (Core vs. optional)
- **How does it relate to other features?** (Ecosystem awareness)

### Quick Reference

| Type | Icon | Purpose | Example |
|------|------|---------|---------|
| **Core Functionality** | ⭐ | Essential, defines product purpose | the primary workflow |
| **Customization** | 🎨 | Personalization & preferences | Output patterns |
| **User Experience** | 👥 | Usability & visual integration | Theme-aware styling |
| **Accessibility** | ♿ | Support for diverse users | Color options |
| **Performance** | 🚀 | Speed & resource optimization | Caching system |
| **Extended Functionality** | ➕ | Optional enhancements | Export options |
| **Developer Experience** | 🛠️ | Developer productivity | API docs |

**For detailed guidance on each type**, see [`references/feature-type-reference.md`](references/feature-type-reference.md)

## Guidelines

### Writing for Multiple Audiences

**For Users**:
- Use clear, non-technical language
- Explain benefits and use cases
- Provide concrete examples
- Include configuration examples

**For Developers**:
- Include code references and file paths
- Explain architecture and design decisions
- Document patterns and conventions
- Link to technical documentation

**For Stakeholders**:
- Lead with business value
- Emphasize impact and ROI
- Focus on verified status, limitations and next steps linked to `backlog`
- Quantify benefits where evidence supports it; do not invent roadmap commitments

### Feature Classification

When assigning feature types:

1. **Identify primary category**: What is this feature's main purpose?
2. **Note secondary categories**: Can it serve multiple purposes?
3. **Explain classification**: Why does this categorization make sense?
4. **Consider user perception**: How do users think about this feature?

### Technical Accuracy

- Reference actual source code paths
- Include line numbers for specific implementations
- Verify all code examples work correctly
- Document technical constraints accurately

### Keeping Documentation Current

- Source status/version from `backlog`/`release` when they change; do not maintain a second status ledger
- Add to limitations if new constraints are discovered
- Route new future-enhancement ideas to `backlog` through its Capture flow; label existing ideas as non-commitments
- Update configuration examples if options change; hand README changes to `readme-updater`

## Common Pitfalls to Avoid

❌ **Too technical for users**: Remember non-technical readers; explain technical concepts
❌ **Too vague for developers**: Provide specific code references and implementation details
❌ **Incomplete feature classification**: Always explain why a feature fits its category
❌ **Missing examples**: Concrete examples are crucial for understanding
❌ **Outdated information**: Keep status and version info current
❌ **Poor cross-linking**: Reference related features; help readers understand relationships
❌ **Missing technical details**: Developers need code references and architecture info

## Integration with Other Skills

The feature-summary skill works as part of a larger feature documentation ecosystem. For detailed integration workflows and examples:

- **Overview of the skill ecosystem**: [`references/ecosystem-diagram.md`](references/ecosystem-diagram.md)
- **Practical integration workflows**: [`references/workflow-integration-guide.md`](references/workflow-integration-guide.md)
- **Quick navigation**: [`references/integration-guide.md`](references/integration-guide.md)
- **Quality checklist**: [`references/quality-checklist.md`](references/quality-checklist.md)

### Recommended Skill Sequence

1. **spec** — agree the contract and Definition of Done
2. **implement** / **test** — build against the spec with a red check first
3. **review** / **quality** — correctness/contract and minimality gates
4. **dod** — turn the green run into a verification record
5. **feature-summary** — document the completed capability for users and stakeholders
6. **readme-updater** → **docs-audit** — sync user-facing README and audit docs drift

### Key Concepts

**spec creates** (project spec path):
- Goal, non-goals and contract
- Design decisions and open questions
- Definition of Done as commands or observable results

**feature-summary creates** (`docs/features/[name]/summary.md`):
- User-facing documentation
- Business value explanation
- Configuration examples
- Roadmap and future enhancements

## Quality Checklist

Before finalizing feature documentation:

- [ ] Feature type classification is clear and explained
- [ ] Business value section explains "why" not just "what"
- [ ] Examples show real-world usage
- [ ] Technical details are accurate with code references
- [ ] Configuration options are clearly documented
- [ ] Status/version claims match `backlog`/`release` or cite the owner when absent
- [ ] Known limitations are honestly documented
- [ ] Future enhancements are labeled non-commitment proposals and routed to `backlog`
- [ ] Cross-references to related features are accurate
- [ ] Documentation is accessible to intended audiences
- [ ] Language is clear and concise
- [ ] All file paths and code references are accurate

## Example Output

Start from `assets/documentation-template.md`; it shows every section in order
with placeholder text. Fill it from the feature's spec and verification record,
not from a different product's summary.

## See Also

- `spec` - Author and audit the plan of record
- `dod` - Verification evidence
- `backlog` - Queue, priorities and status
- `readme-updater` - Keep project README in sync with features

## Related Phase 3 handoffs

- Task-oriented user guides/help/FAQ/migration notes → `user-docs`; stakeholder updates/launch notes → `stakeholder-comms` (this skill owns feature summary).
