---
name: pay-debt
description: Reduce what a ratchet or baseline has been holding back, without breaking anything. Use when asked to lower the numbers, clean up technical debt, fix the baseline, or decide which old violations are worth fixing.
---

# Pay the debt

A baseline stops things from getting worse. This is how they get better.

## 1. Read before fixing

List each baseline with its number. Open several real violations of each. A count does not tell you what it is made of.

## 2. Sort every group

| What it is | What to do |
| --- | --- |
| The rule is wrong (false positive) | Fix the rule, and add the case to its test |
| Fix is local and the behaviour stays | Do it now |
| Fix changes behaviour or a contract | Separate change, approved by a person |
| Fix costs more than the harm | Keep it, and write why |

Start with false positives: they teach people to ignore the check.

## 3. Fix in small groups

One kind of violation at a time, with tests that pass before and after. If nothing tests that code, write the test first.

## 4. Lower the ratchet

Update the baseline **in the same commit** as the fix, so the gain cannot be lost. It only goes down. A number that drops to zero at once deserves a look: the check may have stopped finding files.

## 5. Record what is left

Where the project documents its checks, note for each group: how many, why they stayed, and what would make it worth fixing. The next person should not have to investigate again.

## Report

| Baseline | Before | After | Left, and why |
| --- | --- | --- | --- |
