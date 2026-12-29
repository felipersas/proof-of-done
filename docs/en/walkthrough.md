# A real task, from start to finish

[Contents](../../README.md#contents) · [Next: Why trust is built →](01-why-trust-is-built.md)

One request, *"let customers cancel an order"*, in a small shop. Follow what the agent does, what blocks it, and where a person comes in.

> The commands, code and outputs below were really executed on the [demo project](../../examples/demo-shop/README.md), shortened to fit. The conversation was written to show how the skills are meant to work; yours will be different.

## The whole flow

| | Who | What happens | Result |
| --- | --- | --- | --- |
| 1 | You and the agent | `define-done`: three questions | A list of what must be true |
| 2 | Agent | Writes the tests and the code | Says it finished |
| 3 | Hook | Runs the tests | **Blocked**: shipped orders could be cancelled |
| 4 | Agent | Fixes it; `prove-it` uses the application | Four real answers |
| 5 | Another agent | `interrogate`: tries to break it | **Defect**: cancelling twice returns the stock twice |
| 6 | Agent | Fixes it and creates a test | Everything passes |
| 7 | You | Read the summary and decide | Merge |

Two mistakes were found, and **neither depended on you noticing**.

## 1. Agree on what is done

**You:** Let customers cancel an order.

**Agent** (`define-done`): I read the code. Orders can be `paid` or `shipped`, and each one has an owner. Risk: **high**, because it changes customers' orders and stock.

> **Can an order that was already shipped be cancelled?** I suggest no: the product has already left.

**You:** Right, no.

> **Does the stock return immediately?** I suggest yes, in the same operation.

**You:** Yes.

> **Is a refund part of this?** I suggest leaving it out: there is no payment code here yet.

**You:** Leave it out.

The agent writes the list and waits for your approval:

| # | What must be true | How it will be checked |
| --- | --- | --- |
| 1 | The owner cancels a paid order, and it shows as cancelled | Test and real request |
| 2 | The stock returns | Test |
| 3 | Nobody cancels someone else's order | Test and real request |
| 4 | A shipped order is refused | Test and real request |

**Out of scope:** refund.

## 2. Build, and get blocked

The agent writes the tests from the list, then the code, and tries to finish. The `proof-gate` hook runs the tests first:

```
Not done yet (attempt 1 of 3). Fix the cause, not the check.

not ok 3 - refuses an order already shipped
    200 !== 409
```

Item 4 was missing. You saw nothing: the message went straight to the agent, which added the condition.

```js
if (order.status === "shipped") return { status: 409 }
```

Now the hook lets it through.

## 3. Prove it

Tests call the function. `prove-it` starts the application and makes the same requests a customer would:

| Request | Answer | Item |
| --- | --- | --- |
| Ana cancels her order | `200`, `"status":"cancelled"` | 1 |
| Ana opens the order again | `200`, still cancelled | 1 |
| Ana tries to cancel Bia's order | `404` | 3 |
| Bia tries to cancel her shipped order | `409` | 4 |

Every item has evidence. Many processes would stop here.

## 4. Someone else tries to break it

Because the risk is high, `interrogate` starts a reviewer with fresh context. It receives the list and the change, but not the reasoning of whoever wrote it. Its angle: *what if it happens twice?*

```
stock before: 10
first cancel: 200 stock: 12
second cancel: 200 stock: 14
```

**Defect.** The order had 2 mugs, and the shop "gained" 4. A double click is enough.

All the tests were green, because **nobody had thought of this case**, not in the list and not in the tests. That is what review is for.

## 5. Fix, and make sure it stays fixed

Instead of listing what cannot be cancelled, the code now says what can:

```diff
- if (order.status === "shipped") return { status: 409 }
+ if (order.status !== "paid") return { status: 409 }
```

And the case becomes a test:

```
ok 2 - does not return the stock twice
```

The same attempt as before now gives:

```
first cancel: 200 stock: 12
second cancel: 409 stock: 12
```

## 6. You decide

`finish-change` ends with something you can read in a minute:

> **Ready for your approval.** Customers can cancel paid orders.
>
> **Verified:** the 4 items on the list, plus cancelling twice. 6 tests pass.
> **Not verified:** two requests at exactly the same moment. The demo keeps data in memory; with a real database, this needs its own test.
> **Out of scope:** refund.
> **To undo:** revert the commit. Orders already cancelled stay cancelled.

You did not read every line or test by hand. You decided three things at the beginning and one at the end.

## What did each part do?

| Part | Without it |
| --- | --- |
| The list | Nobody would have asked about shipped orders |
| The hook | You would have found the first mistake |
| The proof | You would only know that the function works, not the application |
| The review | The stock would be wrong in production |
| "Not verified" | You would think that everything had been covered |

## Try it

Open the [demo project](../../examples/demo-shop/README.md) and make the same request to your agent.

---

[Contents](../../README.md#contents) · [Next: Why trust is built →](01-why-trust-is-built.md)
