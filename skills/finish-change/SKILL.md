---
name: finish-change
description: Check that a change is really finished before saying so. Use before writing "done", opening or merging a pull request, or when asked "is anything missing?".
---

# Finish the change

Collect the evidence that the change is finished, and say what was not verified.

## 1. Checks

Run the project's full verification **after the last edit** and read the output. A skipped test did not pass. A command that ran nothing did not pass.

If something fails and you believe it was already failing, run the same command on the base branch in a temporary worktree. Until then, it is yours.

## 2. The list

Open the definition of done and give each item a result: **verified** (with evidence), **failed**, or **not verified** (with the reason). If there is no list, compare with the original request, item by item.

## 3. The diff

Read all of it once, as if someone else had written it:

- Is anything there that was not requested?
- Did a test, a lint rule, a permission or the CI become weaker? Say so explicitly: this needs a person.
- Any secret, personal data, temporary file or commented-out code?
- Was an old way left behind for someone to copy?

## 4. After the merge

List what still depends on someone: deploy, migration, configuration, permission, reprocessing old data, telling users.

## 5. Risk

Classify it as low, medium or high. High risk (money, permissions, personal data, messages, no way back) requires approval from a person and written steps to undo it.

For medium and high, suggest an independent review if there was none.

## 6. Report

Start with the result, in one sentence. Then:

- **Verified**: what, and how
- **Not verified**: what, and why
- **Still to do**: each step, and who does it
- **How to undo it**

If something is missing, the first sentence says so. Do not leave it for the end.
