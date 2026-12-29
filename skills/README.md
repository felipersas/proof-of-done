# Skills

[Português](README.pt-BR.md)

Fourteen short skills that work in any project. They are written in English, but the agent answers in your language.

| When | Skill | What it does |
| --- | --- | --- |
| **Once** | [setup-project](setup-project/SKILL.md) | Shows what the project has, and sets up the rest |
| **Before** | [define-done](define-done/SKILL.md) | Interviews you and writes the definition of done |
| | [guard-architecture](guard-architecture/SKILL.md) | Decides who can import what, and makes it fail |
| | [add-checks](add-checks/SKILL.md) | Adds checks for complexity, types, imports, copied code, secrets, dead code and weak tests |
| | [statechart](statechart/SKILL.md) | Draws and tests everything a status can do |
| **During** | [fix-bug](fix-bug/SKILL.md) | Reproduces a bug before fixing it |
| | [review-tests](review-tests/SKILL.md) | Checks whether the tests would notice a mistake |
| | [prove-it](prove-it/SKILL.md) | Runs the application and saves the evidence |
| **Before merging** | [sync-branch](sync-branch/SKILL.md) | Updates a branch that fell behind, keeping both sides |
| | [blast-radius](blast-radius/SKILL.md) | Finds what can break outside the change |
| | [interrogate](interrogate/SKILL.md) | Tries to break the change, accepting only proven findings |
| | [finish-change](finish-change/SKILL.md) | Says what is verified and what is missing |
| **After** | [correct](correct/SKILL.md) | Turns a repeated correction into a check |
| | [pay-debt](pay-debt/SKILL.md) | Lowers what a baseline has been holding back |

## Install

**Claude Code**, as a plugin. Commands get a prefix, such as `/proof-of-done:define-done`:

```
/plugin marketplace add felipersas/proof-of-done
/plugin install proof-of-done@proof-of-done
```

Then run `/proof-of-done:setup-project` once in each project. To do both from the terminal, use the [setup command](../README.md#install).

**For the whole team**, in the project folder. It is recorded in `.claude/settings.json`; each person still confirms the installation:

```bash
claude plugin marketplace add felipersas/proof-of-done --scope project
claude plugin install proof-of-done@proof-of-done --scope project
```

**To update:** `claude plugin marketplace update proof-of-done`, then `claude plugin update proof-of-done@proof-of-done`.

**Other agents**, or without the prefix:

```bash
npx skills add felipersas/proof-of-done
```

**By hand:** copy the folder of the skill you want to `.claude/skills/`, or to the skills folder of your agent.

## Where to start

Run **setup-project** once. Then use **define-done** at the beginning of a task and **finish-change** at the end. Add the others when you miss them.

```mermaid
flowchart LR
    A["define-done"] --> B["build"] --> C["prove-it"] --> D["interrogate<br/>if risky"] --> E["finish-change"]
    E -. "repeated mistake" .-> F["correct"]
    F ~~~ space[" "]
    style space fill:none,stroke:none
```

## Does it choose the right one?

The [evals](../evals/README.md) measure whether the agent starts the right skill from an ordinary request.

## Credits

Six of them adapt skills from [pstack](https://github.com/cursor/plugins/tree/main/pstack), by Lauren Tan (MIT): blast-radius, correct, interrogate, review-tests, statechart, and prove-it, which is inspired by `create-verification-skill`. See [NOTICE](../NOTICE.md).
