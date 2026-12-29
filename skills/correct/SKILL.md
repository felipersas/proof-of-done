---
name: correct
description: Turn a repeated correction into a check, so the next agent cannot make the same mistake. Use when someone says "again?", "I already told you", "make sure this never happens again", or when the same problem shows up twice.
---

# Correct

Assume the worst case: the next agent sees only the files it opened, copies the nearest example and takes the shortest path that works. That agent can ignore a sentence in the instructions, but it cannot ignore a check that fails.

## 1. Name the type of mistake

Look at the correction, recent fixes, reverts and review comments. Group them. A type deserves a check when it happened **twice**, or **once with real damage**.

If it is neither, fix it and stop here.

## 2. Solve it at the highest level that works

1. **Architecture**: one owner, one path. Delete the old way so nobody copies it.
2. **Types**: make the wrong state impossible to write.
3. **Lint or architecture test**: with a message that says what to use instead.
4. **Behaviour test**: fails if the behaviour breaks.
5. **Instructions**: only for what needs judgement.

If the bad pattern is already common, open a few cases to be sure the rule is right, then use a baseline that can only shrink. `pay-debt` lowers it later.

## 3. Prove that it catches the mistake

Reproduce the **original** mistake and show the check failing with the right message. Then show it passing on the corrected code.

If there is no real case to reproduce, say that the proof is synthetic.

## 4. Clean up

- If the check replaced a sentence in the instructions, remove the sentence.
- If the rule already existed only as text, note that text was not enough.
- If the project keeps a list of what enforces each rule, update it.

## 5. Report

For each type: the evidence, the level chosen, **why the level above did not fit**, and the output of the check failing and passing.

Exceptions to a check are the person's decision, one line at a time, with the reason next to it.

---

Adapted from `correct` in [pstack](https://github.com/cursor/plugins/tree/main/pstack) (Lauren Tan, MIT).
