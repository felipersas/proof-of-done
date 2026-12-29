---
name: guard-architecture
description: Define which modules may import which and enforce it with lint or an architecture test. Use when asked to set architecture rules, forbid imports, stop shortcuts between layers, or when an agent keeps importing something from the wrong place.
---

# Guard the architecture

Turn the intended structure into rules that fail the build.

## 1. Map what exists

Read the folders and the real imports. Draw the current dependencies, including the ones that look wrong. Note which tool the project already uses for lint.

## 2. Agree on the table

Propose a table of who may import whom, based on what the code already mostly does. Ask the person only about the cells where the code disagrees with itself.

Then ask: **what here causes real damage if used directly?** Payments, messages, deletion, customer data. Each of these gets a single owner module.

Start with two or three rules. More can come later.

## 3. Enforce at the strongest level available

1. The language or the package structure forbids it.
2. A lint rule for imports, for feedback on each edit.
3. An architecture test, for questions about the whole project: cycles, files outside every layer, routes without access control.

For access control, list every entry point. Each one declares its protection, or is named in a public list together with what protects it instead. A new one that does neither fails.

A test that finds nothing also passes. Assert that it found the files or routes it was meant to check.

The error message must say **what to use instead**, with the path.

Watch for ways around the rule: aliases, re-exports, dynamic `import()`, `require`, and a new folder outside the map. In ESLint, two blocks that set the same rule for a file do not add up: the last one wins.

In JavaScript and TypeScript, `add-checks` installs and configures the tool for this.

## 4. Deal with what already breaks it

Open a sample first: a rule that flags correct code gets fixed before anything is recorded. Few violations: fix them. Many: record them in a baseline that can only shrink. New violations fail from the first day.

## 5. Prove it

Add each forbidden import on purpose, by every route from step 3, and watch it fail with the right message. Remove it and watch it pass. Show both outputs.

## Deliver

- The table, in the project's documentation
- The rules, running in the same command as the other checks
- The number of violations in the baseline
- What stayed out, and why

Loosening a rule or growing the baseline is the person's decision, never yours.
