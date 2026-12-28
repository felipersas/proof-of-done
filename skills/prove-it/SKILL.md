---
name: prove-it
description: Run the real application, follow the user's path and save evidence that a change works. Use before saying a change is done, when asked "did you see it working?", after a deploy, or to set up a repeatable way to verify a project.
---

# Prove it

Passing tests show that the tests pass. This skill shows that the behaviour exists.

## 1. Know what to prove

Use the definition of done. If there is none, write the statements you will check before you start.

## 2. Find out how to run it

Look for an existing way: a verification skill, scripts, the README. Check that the environment is ready (server, test data, session) before trying the path.

If the project has none, set up the minimum and keep it in the repository:

- one command that starts the application with test data;
- a **feature map**: feature, where it is, how to reach it, what proves it works. Begin with the paths this change touches;
- a script for each path you verify, using roles and labels, never screen coordinates.

## 3. Follow the path

Act as the user would, and check the state **after** the action, not only that the button exists. Also check:

- the refusal: the wrong user or wrong input;
- the repetition: the same action twice;
- console errors and failed requests, even when the screen looks right.

## 4. Look at the evidence

Open every screenshot and read every output. A blank page and an endless spinner are also screenshots.

If anything changes after this point, the evidence expired: run it again.

## 5. Report

| Statement | How it was checked | Evidence | Result |
| --- | --- | --- | --- |

Results: **verified**, **failed** or **not verified**. For the last one, say what is missing. Never write "should work".

## Limits

- Use test accounts and test data. Do not write to production.
- Do not send messages, charge or delete anything real without explicit approval.
- Evidence may contain personal data or tokens. Do not commit or publish it.
- If a sign-in is needed, ask the person to do it. Never ask for a password.

---

Inspired by `create-verification-skill` from [pstack](https://github.com/cursor/plugins/tree/main/pstack) (Lauren Tan, MIT).
