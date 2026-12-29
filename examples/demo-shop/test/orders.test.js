import assert from "node:assert/strict"
import { it } from "node:test"
import { viewOrder } from "../src/services/orders.js"

it("shows an order to its owner", () => assert.equal(viewOrder("ana", "o1").status, 200))
it("hides an order from anyone else", () => assert.equal(viewOrder("bia", "o1").status, 404))
