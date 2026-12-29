---
name: sync-branch
description: Bring a branch that fell far behind its base up to date without losing either side. Use when asked to update a branch, merge the base into it, or resolve many conflicts at once.
---

# Sync a branch

Two things must survive: what the base now **does**, and what this branch set out to **change**.

## 1. Look before merging

- Count the commits on each side and list the files changed on both.
- Read what the base changed in those files: behaviour, contracts, deletions.
- Write one sentence with the purpose of this branch. It decides the conflicts.

## 2. Resolve

- **Behaviour comes from the base.** If it changed a rule, a response or removed something, keep that.
- **Re-apply your own change on top of it.** Do not restore your old version of the file.
- A deletion in the base stays deleted. Remove what only existed for it.
- A new file with the same name on both sides: keep both, rename yours.
- Take generated files and lockfiles from the base, then generate again.

A clean merge can still be broken: search for calls to what either side renamed or removed.

## 3. Compare with the clean base

Run the full verification here, and on the base alone in a temporary worktree:

```bash
git worktree add --detach "$(mktemp -d)" origin/main   # your base branch
```

A failure on both sides came from the base. A failure only here is yours. When a test fails because the base changed the behaviour, update the test to the new behaviour and name the change.

If the project publishes a contract (an API schema, an event, a public type), compare the generated file with the base, field by field.

## 4. What arrived with the merge

New code may break rules that only this branch has. Fix what is cheap. Freeze the rest in the baseline, **and list it in the report**: a baseline that grows without a word hides it.

## 5. Report

- What the base changed that affects this branch
- How the important conflicts were decided
- Failures, separated: already in the base, and caused here
- Results measured **before** the merge (coverage, mutation score, timings) are stale. Measure again or mark them **not verified**

A slow check that runs on demand does not hold the merge. Say that it has not run.
