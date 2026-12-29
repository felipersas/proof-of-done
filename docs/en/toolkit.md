# Toolkit: checks you can add today

[← Limits and sources](12-limits-and-sources.md) · [Contents](../../README.md#contents)

Seven optional checks for JavaScript and TypeScript projects. Each one is an existing tool with its official configuration, so you can keep using it without this repository.

| Check | What it catches | Tool | When it runs |
| --- | --- | --- | --- |
| `complexity` | Functions with too many paths or too much nesting | [ESLint](https://eslint.org/docs/latest/rules/complexity) | Each edit, and before finishing |
| `type-safety` | `any`, `!`, `@ts-ignore` and a forgotten `await`. Requires strict mode if the project already passes it | [typescript-eslint](https://typescript-eslint.io) | Before finishing |
| `imports` | Circular imports, and folders that import what they should not | [dependency-cruiser](https://github.com/sverweij/dependency-cruiser) | Before finishing |
| `duplicates` | Blocks of code copied to another place | [jscpd](https://github.com/kucherenko/jscpd) | Before finishing |
| `secrets` | Passwords, tokens and keys written in the code | [Secretlint](https://github.com/secretlint/secretlint) | Before finishing |
| `dead-code` | Files, exports and packages nobody uses | [Knip](https://knip.dev) | CI |
| `mutation` | Tests that still pass when the code is wrong | [Stryker](https://stryker-mutator.io) | CI, only on the files you choose |

## Add them

The [setup](../../README.md#install) already offers them. To add one later, ask the agent or type `/proof-of-done:add-checks`.

You can also run the script without an agent, from a copy of this repository:

```bash
node skills/add-checks/scripts/checks.mjs plan ../my-project
node skills/add-checks/scripts/checks.mjs add ../my-project --only complexity,imports \
  --forbid "src/ui->src/data: Go through src/services." --write
node skills/add-checks/scripts/checks.mjs prove ../my-project
```

Without `--write`, `add` only shows what it would do.

## Projects that already have problems

The first run records the violations that exist today. From then on, only new ones fail.

- `complexity` and `type-safety` count them per file, and ask you to lower the count when you fix one.
- `imports` keeps the list of known violations.
- `duplicates` keeps the list of known copies.
- `secrets` records nothing. If it finds one, it shows the file, and does not block the agent until you solve it. A real key has to be replaced where it was created, because Git keeps the history. The check reads the current files only. To search old commits, use [Gitleaks](https://github.com/gitleaks/gitleaks).
- `dead-code` keeps only a total. If you fix one problem and create another, the total does not change and the check passes.
- `mutation` keeps the current score as the minimum, up to 80%.

If the project uses the hooks, the agent needs your approval to edit these files.

## What is decided for you, and what you decide

| Limit | Default | To change it |
| --- | --- | --- |
| Complexity of a function | 15, and 4 levels of nesting | `eslint.complexity.mjs`, or `--max-complexity` when adding |
| Types | No `any`, `!` or `@ts-ignore`. No promise left without `await` | `eslint.types.mjs` |
| Circular imports, and production importing tests | Forbidden | `.dependency-cruiser.cjs` |
| Copied code | From 100 tokens and 8 lines. Tests are left out | `.jscpd.json` |
| Secrets | The recommended rules of Secretlint. Files in `.gitignore` are not read | `.secretlintrc.json` |
| Which folder can import which | Nothing. The setup suggests rules from the names of the folders, and you confirm | `--forbid`, or `.dependency-cruiser.cjs` |
| Critical files for mutation | Nothing. You choose | `stryker.config.json` |

For the complete table of layers, use [guard-architecture](../../skills/guard-architecture/SKILL.md). For a rule that came from a repeated mistake, use [correct](../../skills/correct/SKILL.md).

Comments such as `eslint-disable` do not turn off `complexity` and `type-safety`. An exception goes in the baseline, with your approval.

## See each one fail

`prove` plants a mistake for each check, confirms that the check fails and removes the mistake. This is the output on the [demo project](../../examples/demo-shop/README.md):

```
| Check      | Planted mistake                   | Before              | With the mistake |
| complexity | a function with 60 branches       | passes              | blocked          |
| imports    | two files that import each other  | passes              | blocked          |
| imports    | src/ui cannot import src/data     | passes              | blocked          |
| duplicates | the same block in two files       | passes              | blocked          |
| secrets    | a token in the code               | passes              | blocked          |
| dead-code  | a file nobody imports             | passes              | blocked          |
| mutation   | code that no test covers          | measured when added | blocked          |
```

## Which one first

Start with `secrets`, `complexity`, `imports` and, in TypeScript, `type-safety`. Add `duplicates` early if agents write most of the code: they often rewrite a helper that already exists. Add `dead-code` when the project has been through a few rewrites. Leave `mutation` for last: it runs your tests again for each small change it makes to the code, so point it at one to three files, such as the one that charges customers.

A low complexity number does not make code good. If the agent splits one clear function into five confusing ones to pass, raise the limit with `--max-complexity` when adding the check, or later in `eslint.complexity.mjs`. The default is 15.
