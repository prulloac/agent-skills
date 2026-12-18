---
name: readme-updater
description: Use when a repository's README.md needs updating with project metadata, installation instructions, usage examples, or generated sections — updates README content, preserves generated blocks by running their generator, and runs docs-audit after editing.
metadata:
  version: "1.0.0"
---

# README Updater

This skill helps maintain a consistent and up-to-date `README.md` file for your repository. It automates the process of extracting information from the project's codebase to ensure documentation is always in sync with implementation.

> **Boundary:** this skill rewrites user-facing documentation. Repository docs consistency and required sections are owned by the repo's docs audit (for example a `docs-audit` skill). Preserve generated blocks by running their declared generator; do not hand-edit generated content such as a README skill table. After editing, run `docs-audit`/lint.

## Features

1.  **Project Overview Synchronization**: Updates the project description and features list based on the latest implementation.
2.  **Installation & Setup Tracking**: Detects the project type from its manifest and updates setup/installation commands.
3.  **Usage Examples Generator**: Scrapes code examples from test suites or `examples/` directory and integrates them into the README.
4.  **Version and Changelog Linking**: Keeps the current version and links to the `CHANGELOG.md` updated.
5.  **Dependency Visualization**: Optionally generates or updates a list of main dependencies or a simple architecture overview.

## Workflow

### Step 1: Analyze the Workspace

Before updating, the agent must gather context about the project's current state.

- **Check root files**: Identify the manifest(s) the project uses.
- **Determine project type**: Identify the primary language and frameworks used
- **Locate entry points**: Find the main script or binary that users will interact with
- **Extract metadata**: Parse version, name, description from configuration files
- **Discover dependencies**: List main dependencies and development dependencies
- **Find examples**: Look for `examples/`, `demo/`, or `test/` directories with usage samples

### Step 2: Identify Update Scope

Determine what needs updating:

- **README exists?** If not, create from standard template
- **Which sections?** Analyze current README and identify stale sections
- **Version changed?** Compare README version with the version in the project manifest
- **Features updated?** Check if new features need to be documented
- **Dependencies changed?** Verify dependency list is current
- **Examples stale?** Check if example code matches current API

### Step 3: Extract Current Information

Build a profile of the project:

1. **Project metadata**: Name, description, version, repository URL
2. **Installation instructions**: Commands needed to set up the project
3. **Usage examples**: Working code examples from tests or examples directory
4. **Configuration**: Environment variables, config files, custom options
5. **Dependencies**: List of critical or main dependencies
6. **Supported platforms**: OS, runtime versions, and other prerequisites

### Step 4: Update README Content

1. Preserve generated blocks (for example the README skill table): run their
   declared generator instead of hand-editing the generated lines. If no
   generator is declared, ask before changing the block.
2. Then update user-facing sections:

For each section that needs updating:

1. **Project Overview** (Top section):
   - Update project title and description
   - Add/update feature list
   - Add badges (downloads, version, license, build status)

2. **Installation Section**:
   - Update prerequisite list
   - Provide correct install commands for detected project type
   - Include multiple installation methods if applicable

3. **Usage Section**:
   - Add quick start example
   - Update command syntax if changed
   - Include common flags or options

4. **Examples Section**:
   - Extract or update code examples
   - Ensure examples actually work with current version
   - Add multiple usage scenarios

5. **Configuration Section**:
   - Document all environment variables
   - List configuration file locations and formats
   - Provide example configurations

6. **Footer Sections**:
   - Update Contributing link if `CONTRIBUTING.md` exists
   - Keep License reference current
   - Update version and changelog links

### Step 5: Validation & Verification

Run the repository's `docs-audit`/lint gate after editing (if one is declared;
otherwise report that it was not run), and verify the README's correctness:

- ✅ All links are valid and pointing to correct files
- ✅ All commands are correct, tested, and up-to-date
- ✅ Installation steps match actual project requirements
- ✅ Code examples are syntactically correct and runnable
- ✅ Version numbers match across README and the project manifest
- ✅ Tone remains consistent with original documentation
- ✅ No broken markdown syntax (proper formatting)
- ✅ Badge URLs and shields are current

### Step 6: Summary & Report

Generate comprehensive update summary showing:

- What sections were modified
- What metadata was discovered and used
- Any detected issues or recommendations
- Before/after comparison of key sections

## Concrete Example

A worked update, independent of language:

1. **Detect**: the root manifest declares the project name, version and the
   package manager's setup command.
2. **Compare**: the README claims an older version and a stale install command.
3. **Patch**: update the version line, the prerequisite list, the install
   command, and one usage block taken from a working example.
4. **Verify**: every command in the README runs, every link resolves, and the
   version matches the manifest.
5. **Report**: list the sections changed and the metadata source for each.

The per-ecosystem lookup for manifests, setup commands and entry points is in
[references/discovery_patterns.md](references/discovery_patterns.md).

## Output Format Example

When the skill completes an update, it should provide a summary of changes:

### README Update Summary

- ✅ **Installation**: Updated installation section with the current requirements
- ✅ **Usage**: Added current usage examples
- ✅ **Version**: Updated to match the project manifest
- ✅ **Features**: Expanded the feature list
- ✅ **Badges**: Added version and license badges
- ✅ **Configuration**: Documented environment variables and setup

## References

- [README Template](references/readme_template.md) - Standard layout for project documentation.
- [Project Discovery Patterns](references/discovery_patterns.md) - How to find project info across different languages.

## Related Phase 3 handoffs

- Contributor onboarding tour/clean-clone verification → `contributor-onboarding`; task guides/help → `user-docs`; cross-client setup claims → `portability`.
