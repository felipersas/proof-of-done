---
name: blast-radius
description: Find what a change can break outside its own diff, and prove the one fact that makes it safe. Use for "what could this break?", or before merging a small change to something shared (a contract, a schema, a queue, a permission, a common function).
---

# Blast radius

Search already lists who calls a function. Look for the breaks that search does not show.

## 1. Find the fact

Read what was added, changed and removed, and what now behaves differently. Then complete this sentence:

> This change is safe **only if** ______.

Spend your time on that fact.

## 2. Look where search stops

- **Contracts**: who consumes this API, event or file outside this repository? If the contract is generated, generate it before and after and compare the two.
- **Work in progress**: messages already in the queue will meet the new code.
- **Stored data**: old rows, saved JSON and caches that the new code will read.
- **Dynamic use**: names built from text, late imports, dependency injection.
- **Mocks**: tests that imitate the old shape and keep passing.
- **External responses**: fields used without validation.
- **More than one environment**: another service, worker or version running the same code during the deploy.
- **Shared definitions**: changing one changes every consumer at once.

## 3. Prove it

Go as far up as is cheap, and say where you stopped:

1. You said so. Worth nothing alone.
2. You pointed to `file:line` or to the library's own code.
3. You followed the failure step by step and it does not arrive.
4. You ran a test or script, against the real code, that fails if you are wrong.
5. You reproduced it in the running application with test data.

## 4. Report

- What the change does, including the part that is not obvious
- The fact, how far it was proven, and the evidence. Write **not proven** when that is the case
- Risks: how it breaks, where, likelihood, cost, how to check
- What you checked and discarded
- The cheapest test that would catch the real problem

Finding nothing is an answer. Never invent a caller.

---

Adapted from `blast-radius` in [pstack](https://github.com/cursor/plugins/tree/main/pstack) (Lauren Tan, MIT).
