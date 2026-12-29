import assert from "node:assert/strict"
import { spawnSync } from "node:child_process"
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import path from "node:path"
import { afterEach, beforeEach, describe, it } from "node:test"
import { fileURLToPath } from "node:url"

const script = path.join(path.dirname(fileURLToPath(import.meta.url)), "checks.mjs")
let root

beforeEach(() => {
  root = mkdtempSync(path.join(tmpdir(), "add-checks-"))
})

afterEach(() => rmSync(root, { recursive: true, force: true }))

const run = (action, ...args) => spawnSync("node", [script, action, root, ...args], { encoding: "utf8" })

function files(contents) {
  for (const [name, text] of Object.entries(contents)) {
    mkdirSync(path.dirname(path.join(root, name)), { recursive: true })
    writeFileSync(path.join(root, name), typeof text === "string" ? text : JSON.stringify(text))
  }
}

const shop = { "package.json": { scripts: { test: "node --test" } }, "src/ui/a.js": "", "src/data/b.js": "" }

describe("without installing anything", () => {
  it("shows which checks already exist", () => {
    files({ ...shop, "knip.json": "{}", ".dependency-cruiser.js": "", "eslint.config.mjs": "export default [{ rules: { complexity: 'error' } }]" })
    const { stdout } = run("plan")
    assert.match(stdout, /complexity .* yes: eslint\.config\.mjs/)
    assert.match(stdout, /imports .* yes: \.dependency-cruiser\.js/)
    assert.match(stdout, /dead-code .* yes: knip\.json/)
    assert.match(stdout, /mutation .* can be added/)
  })

  it("offers type rules only for TypeScript", () => {
    files(shop)
    assert.match(run("plan").stdout, /type-safety .* TypeScript only/)
    assert.match(run("add", "--only", "type-safety", "--write").stdout, /skip  type-safety: TypeScript only/)
    files({ "tsconfig.json": "{}" })
    assert.match(run("plan").stdout, /type-safety .* can be added/)
  })

  it("does not offer mutation testing without tests", () => {
    files({ "package.json": {} })
    assert.match(run("plan").stdout, /mutation .* needs tests first/)
  })

  it("the preview changes nothing", () => {
    files(shop)
    const { stdout, status } = run("add", "--only", "complexity,imports", "--forbid", "src/ui->src/data")
    assert.equal(status, 0)
    assert.match(stdout, /would install eslint, dependency-cruiser/)
    assert.match(stdout, /Nothing was changed/)
    assert.deepEqual(readdirSync(root).sort(), ["package.json", "src"])
  })

  it("keeps the configuration that the project already has", () => {
    files({ ...shop, "knip.json": '{"mine":true}' })
    const { stdout } = run("add", "--only", "dead-code", "--write")
    assert.match(stdout, /skip  dead-code/)
    assert.equal(readFileSync(path.join(root, "knip.json"), "utf8"), '{"mine":true}')
    assert.equal(existsSync(path.join(root, "node_modules")), false)
  })

  for (const [name, args, message] of [
    ["an unknown check", ["--only", "magic"], /Unknown check: magic/],
    ["no check", [], /Choose with --only/],
    ["mutation without critical files", ["--only", "mutation"], /--critical/],
    ["a critical file that does not exist", ["--only", "mutation", "--critical", "src/no.js"], /File not found: src\/no\.js/],
    ["a rule about a folder that does not exist", ["--only", "imports", "--forbid", "src/ui->src/nope"], /Folder not found: src\/nope/],
    ["a rule without a direction", ["--only", "imports", "--forbid", "src/ui"], /Write the rule as/],
    ["an invalid limit", ["--only", "complexity", "--max-complexity", "many"], /whole number/],
  ]) {
    it(`refuses ${name}, and changes nothing`, () => {
      files(shop)
      const { stderr, status } = run("add", ...args, "--write")
      assert.equal(status, 1)
      assert.match(stderr, message)
      assert.deepEqual(readdirSync(root).sort(), ["package.json", "src"])
    })
  }

  it("proving fails when there is nothing to prove", () => {
    files(shop)
    assert.equal(run("prove").status, 1)
  })

  it("says that other languages are not covered", () => {
    files({ "go.mod": "" })
    assert.match(run("plan").stderr, /JavaScript and TypeScript/)
  })
})
