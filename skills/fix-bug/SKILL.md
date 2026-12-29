---
name: fix-bug
description: Fix a bug by reproducing it first with a check that fails. Use when something is broken, wrong or behaves unexpectedly: an error message, a failing screen, a wrong number, "it stopped working", "this should not happen".
---

# Fix a bug

A fix without a reproduction is a guess. The check that failed before and passes after is the proof.

## 1. Understand what is wrong

Find out what happened, what should have happened, and since when. Read the error, the logs and recent changes before asking anything. Ask only when two behaviours are plausible and the code does not say which is right.

## 2. Reproduce it

Write the smallest check that shows the problem: a test if possible, otherwise a script or exact steps. Run it and **see it fail for the reason that was reported**, not because of a mistake in the check.

Cannot reproduce it? Say so. Show what you tried and what information is missing. Do not "fix" it anyway.

## 3. Find the cause

Follow the failure to the place where the first wrong thing happens. State the cause in one sentence, with `file:line`, and what confirms it.

These are symptoms, not causes: a missing `null` check, an exception that needs catching, a delay that "solves" it.

## 4. Look for siblings

Search for the same mistake in other places. Fix those that are really the same problem; list the others.

## 5. Fix it

Make the smallest change that removes the cause. Do not improve other things along the way.

If the only way to pass is to change an existing test, stop: either the test was wrong, and you explain why, or the fix is.

## 6. Prove it

- The check from step 2 now passes.
- Undo the fix for a moment and see it fail again.
- The rest of the checks pass.
- If someone can see the behaviour, use `prove-it`.

## 7. Report

- **Cause**: one sentence
- **Fix**: what changed
- **Proof**: failed before, passes now
- **Impact**: who was affected, and whether existing data needs repair
- **Not verified**: what remains open

If this type of mistake has happened before, suggest `correct`.
