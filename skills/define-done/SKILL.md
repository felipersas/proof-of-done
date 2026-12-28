---
name: define-done
description: Interview the person and write a definition of done before a task starts. Use when they say "define done", "interview me", "let's scope this", or bring a feature, bug or change whose expected result is not yet clear enough to verify.
---

# Define done

Turn a request into a short list of statements that someone else can check. Do not write any code in this skill.

Speak the person's language, including in the final document.

## 1. Look before asking

Read the request, the code it touches, and any related issue or document. Never ask what you can find out yourself.

Then state in two or three lines what you understood and what risk you see:

- **Low**: easy to undo, a check would notice a mistake. Ask at most 2 questions, or none.
- **Medium**: ordinary feature or fix. Up to 5 questions.
- **High**: money, permissions, personal data, messages to people, or no way back. As many as needed.

## 2. Interview

Ask **one question at a time**. For each one, offer the answer you would choose and why, so the person can just agree.

Use the question tool if there is one. Ask only what changes what will be built or how it will be checked. Cover, in this order, whatever is still open:

1. **Problem.** Who is affected, and what happens today?
2. **Result.** What will that person see or be able to do that they cannot now?
3. **Out of scope.** What must not change?
4. **Refusal.** Who must *not* be able to do this? What happens with wrong input?
5. **Failure.** What if it runs twice, stops halfway, or an external service is down?
6. **Proof.** What would convince you that it works, without reading the code?
7. **Way back.** How do we undo it?

When an answer is vague, ask for an example: "fast" becomes "how long is too long?". When two answers conflict, show the conflict and ask which one wins.

If the person says "you decide", choose the safer option and record it as an **assumption**. Stop as soon as every statement can be checked.

## 3. Write

Fill in [template.md](template.md). Each statement needs:

- one observable behaviour, not an implementation detail;
- **how** it will be checked: a command, a test, or exact steps;
- at least one statement about what must be **refused** or must **not** happen, unless the risk is low.

Reread each one and ask: *could two people disagree about whether this passed?* If so, rewrite it.

Save it where the project keeps task documents. If there is no such place, use `docs/done/<task>.md`.

## 4. Confirm

Show the list and the assumptions, and ask for approval. Building starts only after that.

If the list changes during the work, say what changed and why. Never adjust it silently to match what was built.
