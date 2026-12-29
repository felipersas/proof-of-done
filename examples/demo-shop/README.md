# Demo project: a small shop

[Português](README.pt-BR.md) · Used in [A real task, from start to finish](../../docs/en/walkthrough.md)

A shop with two orders, in memory and without dependencies. It lets a customer view their order, and nothing else. Cancelling is **your** task.

## Practise

1. Copy this folder out of the repository, run `git init` and make a first commit.
2. Open it with Claude Code and [install the skills](../../skills/README.md#install).
3. Type `/proof-of-done:setup-project` and choose the standard level.
4. In a new session, ask: *"Let customers cancel an order."*

Compare the result with the [walkthrough](../../docs/en/walkthrough.md). Did your agent think of cancelling twice?

## Commands

```bash
npm test
npm start
curl -H "x-customer: ana" localhost:3000/orders/o1
```

The `x-customer` header stands in for a sign-in. Do not do this in a real application.
