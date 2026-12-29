---
name: add-checks
description: Add ready-made automatic checks to a JavaScript or TypeScript project, such as complexity limits, type safety, forbidden and circular imports, dead code and mutation testing. Use when asked to add quality checks or quality gates, limit complexity, forbid any, find unused code, set up mutation testing, or make a check block the agent.
---

# Add checks

Installs known tools with their own official configuration, records what is already wrong so that old code does not block anyone, and proves that each one catches a real mistake.

| Check | Tool | Runs |
| --- | --- | --- |
| `complexity` | ESLint | Each edit, and before finishing |
| `type-safety` | typescript-eslint, and `tsc --strict` when the project already passes it | Before finishing |
| `imports` | dependency-cruiser | Before finishing |
| `dead-code` | Knip | CI |
| `mutation` | Stryker | CI, only on critical files |

Speak the person's language. Change nothing before they approve.

## 1. See what fits

```bash
node <this skill's folder>/scripts/checks.mjs plan .
```

Recommend **one or two**, with the reason in this project. `complexity` and `imports` are fast and a good start. In TypeScript, add `type-safety`: it forbids `any`, `!` and `@ts-ignore`, and catches a forgotten `await`. Suggest `mutation` only when tests exist and pass, and there are files where a silent mistake is expensive.

Not JavaScript or TypeScript? Say that this script does not cover it, and offer the usual tool of that language by hand.

## 2. Decide with the person

- **imports:** which folder must not import which, and what to use instead. Read the real imports first and propose the rules.
- **mutation:** which files. Money, permissions, sending messages. Start with one to three.
- **CI:** whether to add a workflow (`--ci`).

## 3. Preview and apply

```bash
node <this skill's folder>/scripts/checks.mjs add . --only complexity,imports \
  --forbid "src/ui->src/data: Go through src/services."
```

Show what it will install and create. After approval, run it again with `--write`. For the others: `--critical src/payments.ts`, `--max-complexity 15`, `--source src,lib`.

It skips a check that the project already has. Do not replace it: suggest improving that one.

## 4. Prove it

```bash
node <this skill's folder>/scripts/checks.mjs prove .
```

It plants one mistake for each check, expects a failure, and removes the mistake. Show the table. If something was **not caught**, fix it or remove it: a check that catches nothing gives false confidence.

## 5. Hand over

- How many old violations were recorded, and in which file.
- How long each check takes. If the ones before finishing pass three minutes, move the slowest to CI.
- What the person will see: `npm run check:<name>`.

## Afterwards

- **Old violation fixed?** ESLint asks to lower the baseline: `npm run check:complexity -- --prune-suppressions`, and the same for `check:type-safety`. For dead code, lower the number in `package.json`.
- **New violation?** Fix the code. Raising a limit or growing a baseline is the person's decision, never yours.
- **High complexity?** Do not split a function only to satisfy the number. Look for the separate decisions inside it, and give each one a name.
