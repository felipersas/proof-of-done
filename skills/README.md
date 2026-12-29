# Skills

[Português](README.pt-BR.md)

Nine short skills that work in any project. They are written in English, but the agent answers in your language.

| When | Skill | What it does |
| --- | --- | --- |
| **Before** | [define-done](define-done/SKILL.md) | Interviews you and writes the definition of done |
| | [guard-architecture](guard-architecture/SKILL.md) | Decides who can import what, and makes it fail |
| | [statechart](statechart/SKILL.md) | Draws and tests everything a status can do |
| **During** | [review-tests](review-tests/SKILL.md) | Checks whether the tests would notice a mistake |
| | [prove-it](prove-it/SKILL.md) | Runs the application and saves the evidence |
| **Before merging** | [blast-radius](blast-radius/SKILL.md) | Finds what can break outside the change |
| | [interrogate](interrogate/SKILL.md) | Tries to break the change, accepting only proven findings |
| | [finish-change](finish-change/SKILL.md) | Says what is verified and what is missing |
| **After** | [correct](correct/SKILL.md) | Turns a repeated correction into a check |

## Install

**Claude Code**, as a plugin. Commands get a prefix, such as `/proof-of-done:define-done`:

```
/plugin marketplace add felipersas/proof-of-done
/plugin install proof-of-done@proof-of-done
```

**Other agents**, or without the prefix:

```bash
npx skills add felipersas/proof-of-done
```

**By hand:** copy the folder of the skill you want to `.claude/skills/`, or to the skills folder of your agent.

## Where to start

Use **define-done** at the beginning of a task and **finish-change** at the end. Add the others when you miss them.

```mermaid
flowchart LR
    A["define-done"] --> B["build"] --> C["prove-it"] --> D["interrogate<br/>if risky"] --> E["finish-change"]
    E -. "repeated mistake" .-> F["correct"]
    F ~~~ space[" "]
    style space fill:none,stroke:none
```

## Credits

Six of them adapt skills from [pstack](https://github.com/cursor/plugins/tree/main/pstack), by Lauren Tan (MIT): blast-radius, correct, interrogate, review-tests, statechart, and prove-it, which is inspired by `create-verification-skill`. See [NOTICE](../NOTICE.md).
