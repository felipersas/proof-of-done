# 5. Architecture rules

[← Guardrails](04-guardrails.md) · [Contents](../../README.md#contents) · [Next: Runtime proof →](06-runtime-proof.md)

Decide which module may depend on which, and make the build fail when someone breaks that.

## Why this matters more with agents

An agent looks for the shortest path that works. If a page can import the database client, sooner or later one will. The code runs, the tests pass and the review may not notice, because nothing is broken yet.

Then the next agent finds that file and copies it as an example.

A lint rule that forbids the import stops this in the same session, and its message can point to the right path. A diagram in the documentation cannot do that.

## Start with the direction of dependencies

Draw the layers and the arrows that are allowed. Everything else is forbidden.

```mermaid
flowchart TD
    UI["ui<br/>pages, components, routes"] --> S["services<br/>business rules, permissions"]
    S --> D["data<br/>queries, storage"]
    S --> I["integrations<br/>external providers"]
    UI --> DO["domain<br/>pure types and rules"]
    S --> DO
    D --> DO
    I --> DO
    UI -. "forbidden" .-x D
    UI -. "forbidden" .-x I
```

| Who imports ↓ / what → | ui | services | data | integrations | domain |
| --- | --- | --- | --- | --- | --- |
| ui | yes | yes | **no** | **no** | yes |
| services | **no** | yes | yes | yes | yes |
| data | **no** | **no** | yes | **no** | yes |
| integrations | **no** | **no** | **no** | yes | yes |
| domain | **no** | **no** | **no** | **no** | yes |

The names are an example. Fill in the whole table for your project and have a tool check it. If your team cannot agree on a cell, solve that first.

## Rules worth enforcing

| Rule | What it prevents | How to check |
| --- | --- | --- |
| Layers only point one way | Pages with queries, business rules spread everywhere | Forbidden imports per folder |
| A dangerous package has one owner | Charging or sending messages without passing through the checks | Package allowed in one folder only |
| Modules have a front door | Code depending on another module's internals | Only the module's `index` can be imported from outside |
| No import cycles | Changes that spread, initialization errors that are hard to find | Cycle detection |
| The domain is pure | Rules that need a database or a network to be tested | Domain imports nothing from outside |
| Server code stays on the server | Secrets in the browser bundle | Client files cannot import server modules |
| Configuration is read in one place | Missing variables discovered in production | Environment access allowed in one file |
| Production does not import tests | Fake data in production | Test folders forbidden for the rest |
| What is being retired does not grow | The old way spreading while you migrate | Deprecated module forbidden, with a baseline |
| Every file belongs to a layer | A `utils` folder that escapes every rule | Fail on files outside the map |

The last one is easy to forget. Without it, moving the shortcut to a new folder is enough to get around all the others.

You do not need all of them. Start with the direction of the layers and the owner of the most dangerous package.

## One door for what is dangerous

If you add only one rule, make it this one. Pick what causes real damage, such as payments, messages, deletion or access to customer data, and leave a single way in.

```mermaid
flowchart LR
    P["Page"] --> C["chargeOrder()"]
    J["Scheduled job"] --> C
    W["Webhook"] --> C
    C --> G{"Permission?<br/>Already charged?<br/>Within the limit?"}
    G -- no --> R["Refuse and record"]
    G -- yes --> S["Payment provider"]
    P -. "import forbidden" .-x S
    J -. "import forbidden" .-x S
```

The protections then live in one place, and one test covers every caller. With several ways in, sooner or later a new one forgets a check.

<details>
<summary><b>In practice, with ESLint</b></summary>

```js
export default [
  {
    files: ["src/ui/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": ["error", {
        patterns: [
          {
            regex: "^(@/|(\\.\\.?/)+)data(/|$)",
            message: "ui cannot import data. Create or use a function in src/services.",
          },
          {
            regex: "^stripe(/|$)",
            message: "Call chargeOrder() in src/services/billing. It checks permission and avoids charging twice.",
          },
        ],
      }],
    },
  },
]
```

The full version, which generates the rules from the table of layers, is in [`examples/architecture-rules`](../../examples/architecture-rules/).

Three traps that make the rule look active when it is not:

- **ESLint does not merge the same rule.** If two blocks define `no-restricted-imports` for the same file, the last one replaces the first, and the first restrictions disappear without warning.
- **`no-restricted-imports` does not see `import()`.** Dynamic imports need another rule.
- **Aliases are another path.** Forbidding `../data` does not forbid `@/data`. Test both.

</details>

<details>
<summary><b>When lint is not enough</b></summary>

Lint looks at one file at a time. For questions about the whole project, write an **architecture test**: a test that reads the code instead of running it.

- Is there an import cycle?
- Does every route declare who can access it?
- Is there any file outside the map of layers?
- Does more than one file write to this table?

It runs with the other tests and fails like any of them.

| Language | Common tools |
| --- | --- |
| JavaScript and TypeScript | ESLint, [dependency-cruiser](https://github.com/sverweij/dependency-cruiser) |
| Python | [Import Linter](https://github.com/seddonym/import-linter) |
| Java and Kotlin | [ArchUnit](https://www.archunit.org/) |
| Go | `internal` packages, enforced by the compiler |
| Any | A small test that lists files and imports |

Whenever the language itself can forbid it, prefer that: separate packages, private modules and `internal` folders are stronger than any lint.

In JavaScript and TypeScript, the [toolkit](toolkit.md) can set up dependency-cruiser for you.

</details>

## Adopting in a codebase that already breaks the rule

```mermaid
flowchart LR
    A["Write the rule"] --> B{"Many<br/>violations?"}
    B -- no --> C["Fix them all"] --> E["Absolute rule"]
    B -- yes --> D["Baseline that<br/>can only shrink"]
    D -- "reached zero" --> E
    E ~~~ space[" "]
    style space fill:none,stroke:none
```

Then prove it works: add the forbidden import on purpose, see the failure and check that the message says what to use instead.

<details>
<summary><b>Exceptions</b></summary>

There will be some. A good exception:

- is **specific**: one file and one import, never a whole folder;
- has a **written reason** next to it;
- is **approved by a person**, because an agent stuck on the rule has an incentive to loosen it;
- is **counted**, so the number cannot grow in silence.

If the same exception keeps being requested, the rule may be wrong, so look at the design.

</details>

<details>
<summary><b>What not to turn into a rule</b></summary>

- **Taste.** If two options are equally good, the rule only creates friction.
- **What is still being discovered.** In a new project, enforce one or two boundaries and wait for the rest to become clear.
- **What nobody can explain.** Every rule needs a sentence saying which problem it prevents.

These rules only control where the code is. A project with perfect layers can still have the wrong business rule, which is what the [next chapters](06-runtime-proof.md) cover.

</details>

## Checklist

- [ ] The table of who can import whom exists and is complete
- [ ] It is enforced by a tool, on every pull request
- [ ] Payments, messages and deletion have a single door
- [ ] Every file belongs to a layer
- [ ] Error messages say what to use instead
- [ ] Each rule has been seen failing
- [ ] Changing a rule or its baseline requires a person

---

[← Guardrails](04-guardrails.md) · [Contents](../../README.md#contents) · [Next: Runtime proof →](06-runtime-proof.md)
