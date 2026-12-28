---
name: statechart
description: Draw and test everything a status can do. Use when creating or changing a status field (order, payment, approval, subscription), adding a transition, or investigating "it got stuck in X" or "it jumped from X to Y".
---

# Statechart

Bugs in statuses usually come from a path nobody drew. Draw them all, then test the code against the drawing.

## 1. Find the owner

Find every place that writes the status. If there is more than one, that is the first finding: suggest a single function before continuing.

Then find or create **one** table of allowed transitions, in the code:

```ts
const TRANSITIONS = {
  waiting: ["running", "discarded", "expired"],
  running: ["finished", "failed"],
  finished: [],
  failed: ["running"],
  discarded: [],
  expired: [],
} as const
```

## 2. Write the rules

- Every state can be reached.
- Every state that is not final has a way out.
- Nothing leaves a final state.
- The external effect happens **once**, even with a double click or a retry.
- Only the right person or system can make each move.

Ask the person when a rule is about the product and not the code.

## 3. Draw it

Use the words of whoever uses the system, not the names in the code:

```mermaid
stateDiagram-v2
  direction LR
  [*] --> Waiting: requested
  Waiting --> Running: approved
  Waiting --> Discarded: refused
  Waiting --> Expired: 24 h passed
  Running --> Finished: provider accepted
  Running --> Failed: provider refused
  Failed --> Running: try again
```

Show it to the person and ask: *is anything here impossible, or missing?* This step often finds the problem.

## 4. Test it

1. **The table**: for every pair of states, the code accepts exactly what the table allows. Check reachability and dead ends from the table too.
2. **Sequences**: use property-based testing (fast-check, Hypothesis or similar) to generate random steps, including repeats and failures, and check the rules after each one.
3. **Real races**: two simultaneous requests need a test against a real database. Mocks do not prove this.

When a sequence breaks a rule, report the shortest one in the diagram's words: "requested → approved → approved again → charged twice".

## Deliver

The diagram, the table, the tests, and what guarantees each rule.

---

Adapted from `statechart` in [pstack](https://github.com/cursor/plugins/tree/main/pstack) (Lauren Tan, MIT). The original checks a formal model; this version tests the code itself.
