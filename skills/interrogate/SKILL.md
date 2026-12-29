---
name: interrogate
description: Try to break a change before it is merged, accepting only findings proven by running something. Use for "interrogate this", "try to break this", "review this PR", or before merging a risky change (money, permissions, state, data, messages to people).
---

# Interrogate

An ordinary review reads the diff and gives opinions, and wrong ones sound like right ones. This one accepts only what was **run**. It fixes nothing: it reports.

## 1. Frame it

Write, in a few lines:

- what the change promises;
- what must **never** be violated (for example: one customer never sees another's data);
- the base commit, and the command that passes today.

Without the second item, a reviewer hunts for style. Do not continue without it.

## 2. Pick the angles

One to three, only those the change exposes:

| Angle | Question |
| --- | --- |
| Request | Is every item in the definition of done covered? |
| Permission | Can someone read or change what they should not? |
| State | Two requests at once, a retry, a stop halfway? |
| Side effects | Can something be sent, charged or deleted twice? |
| Input | Empty, huge, malformed, another time zone? |
| Dependencies | The external service is slow or returns an error? |

## 3. Attack

Start one `proof-of-done:reviewer` agent per angle. It has fresh context, no editing tools, and works on a copy. If that agent is not available, use another subagent with the same rules. If you cannot start subagents, do it in a new session, not in the one that wrote the code.

Give each one the frame, the diff and one angle. Leave out the author's reasoning. Rules for all:

- prove each finding with a failing test, a script or a command and its output;
- do not touch production, push or fix anything;
- nothing found is a valid result.

## 4. Check the findings yourself

Run each command again. Then classify:

- **Defect**: violates the frame, on a path that happens in real use.
- **Test gap**: the behaviour is right, but nothing would fail if it broke.
- **Not proven**: nobody managed to run it. Listed separately, never as a defect.
- **Discarded**: does not reproduce, with the reason.

## 5. Report

For each defect: what is violated, `file:line`, the command, the output and the consequence in real use. Then the test gaps, the not proven, the discarded and what was not reviewed.

Keep the failing tests: whoever fixes it starts from them.

---

Adapted from `interrogate` in [pstack](https://github.com/cursor/plugins/tree/main/pstack) (Lauren Tan, MIT).
