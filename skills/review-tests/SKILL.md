---
name: review-tests
description: Find out whether tests would notice if the code were wrong. Use after writing or changing tests, when tests were generated together with the code, or before trusting a green suite on something important.
---

# Review tests

A test is a claim about what the caller can observe: a return value, an error, stored state, something sent. Private helpers and call order are implementation.

## Two edits per test

Work on a copy of the file and undo each edit afterwards.

1. **Break the behaviour.** Return a wrong value, skip an effect, do it twice, remove a permission check. Run the test. **Still green? It proves nothing.**
2. **Change only the inside.** Rename a private function, reorder independent calls. Run the test. **Red? It is tied to the implementation.**

## Why a test stays green when it should not

- The assertion is loose: "is defined", "was called".
- The expected value is calculated by the code being tested.
- It checks data that the test itself created.
- The mock returns the right answer whatever the code does.
- The test was skipped, or the file never ran.

## What important code needs

- The accepted case **and** the refused one.
- In a refusal, proof that the effect **did not happen**, not only that an error appeared.
- Mocks at the boundary (network, clock), never on the unit being tested.
- Example data copied from a real response, without personal data, not imagined.

## Mutation testing

If the project has a tool for it, run it on the files where a silent mistake would be expensive. For each surviving change, write the test that catches it. Some have no visible effect: list them with the reason.

If there is no tool yet, `add-checks` can set it up for the critical files.

Never lower the required score, and never weaken the code to make a test pass.

A score describes the code it ran on: after a merge or a large change, it is stale. An interrupted run may leave copies of the project behind (Stryker uses `.stryker-tmp/`). Delete them, and keep the test runner from reading that folder.

## Report

| Test | Fails when the behaviour breaks? | Survives an internal change? | Action |
| --- | --- | --- | --- |

---

Adapted from `review-tests` in [pstack](https://github.com/cursor/plugins/tree/main/pstack) (Lauren Tan, MIT).
