import assert from "node:assert/strict"
import { spawnSync } from "node:child_process"
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import path from "node:path"
import { afterEach, beforeEach, describe, it } from "node:test"
import { fileURLToPath } from "node:url"

const here = path.dirname(fileURLToPath(import.meta.url))
const config = JSON.parse(readFileSync(path.join(here, "architecture.json"), "utf8"))
let root

beforeEach(() => {
  root = mkdtempSync(path.join(tmpdir(), "architecture-"))
})

afterEach(() => rmSync(root, { recursive: true, force: true }))

function check(files, overrides = {}) {
  for (const [name, text] of Object.entries(files)) {
    mkdirSync(path.dirname(path.join(root, name)), { recursive: true })
    writeFileSync(path.join(root, name), text)
  }
  const target = path.join(root, "architecture.json")
  writeFileSync(target, JSON.stringify({ ...config, ...overrides }))
  return spawnSync("node", [path.join(here, "check-imports.mjs"), target], { encoding: "utf8" })
}

const healthy = {
  "src/domain/order.ts": "export const total = 1",
  "src/data/orders.ts": 'import { Pool } from "pg"\nimport { total } from "../domain/order"\nexport const save = () => [Pool, total]',
  "src/services/orders.ts": 'import { save } from "@/data/orders"\nexport const place = save',
  "src/ui/page.tsx": 'import { place } from "../services/orders"\nexport default place',
}

describe("check-imports", () => {
  it("accepts a project that respects the layers", () => {
    const result = check(healthy)
    assert.equal(result.status, 0, result.stderr)
    assert.match(result.stdout, /4 files checked/)
  })

  const shortcuts = {
    "relative import": 'import { save } from "../data/orders"',
    "alias": 'import { save } from "@/data/orders"',
    "import split across lines": 'import {\n  save,\n} from "../data/orders"',
    "re-export": 'export { save } from "../data/orders"',
    "side-effect import": 'import "../data/orders"',
    "dynamic import": 'const load = () => import("../data/orders")',
    "require": 'const { save } = require("../data/orders")',
  }
  for (const [name, text] of Object.entries(shortcuts)) {
    it(`refuses the interface reaching the data layer: ${name}`, () => {
      const result = check({ ...healthy, "src/ui/shortcut.ts": text })
      assert.equal(result.status, 1)
      assert.match(result.stderr, /src\/ui\/shortcut\.ts \(ui\) cannot import src\/data\/orders\.ts \(data\)/)
      assert.match(result.stderr, /ui may import: services, domain/)
    })
  }

  it("keeps a package behind its owner and says what to use instead", () => {
    const result = check({ ...healthy, "src/services/pay.ts": 'import Stripe from "stripe/lib"' })
    assert.equal(result.status, 1)
    assert.match(result.stderr, /cannot import "stripe".*chargeOrder\(\)/)
  })

  it("does not confuse packages with similar names", () => {
    assert.equal(check({ ...healthy, "src/services/format.ts": 'import x from "pg-format"' }).status, 0)
  })

  it("refuses a file outside every layer", () => {
    const result = check({ ...healthy, "src/helpers/misc.ts": "export const a = 1" })
    assert.equal(result.status, 1)
    assert.match(result.stderr, /belongs to no layer/)
  })

  it("finds an import cycle inside one layer", () => {
    const result = check({
      ...healthy,
      "src/domain/a.ts": 'import { b } from "./b"\nexport const a = b',
      "src/domain/b.ts": 'import { a } from "./a"\nexport const b = a',
    })
    assert.equal(result.status, 1)
    assert.match(result.stderr, /Import cycle: src\/domain\/a\.ts -> src\/domain\/b\.ts -> src\/domain\/a\.ts/)
  })

  const old = { ...healthy, "src/ui/old.ts": 'import { save } from "../data/orders"' }
  const known = "src/ui/old.ts -> src/data/orders.ts"

  it("tolerates a known violation but refuses a new one", () => {
    assert.equal(check(old, { baseline: [known] }).status, 0)
    const result = check({ "src/ui/new.ts": 'import { save } from "../data/orders"' }, { baseline: [known] })
    assert.equal(result.status, 1)
    assert.match(result.stderr, /src\/ui\/new\.ts/)
    assert.doesNotMatch(result.stderr, /src\/ui\/old\.ts/)
  })

  it("asks to remove a fixed violation from the baseline", () => {
    const result = check(healthy, { baseline: [known] })
    assert.equal(result.status, 1)
    assert.match(result.stderr, /Already fixed/)
  })

  it("fails when there is nothing to check", () => {
    mkdirSync(path.join(root, "src"))
    const result = check({})
    assert.equal(result.status, 1)
    assert.match(result.stderr, /not looking at anything/)
  })
})
