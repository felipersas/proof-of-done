import assert from "node:assert/strict"
import { spawnSync } from "node:child_process"
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import path from "node:path"
import { afterEach, beforeEach, describe, it } from "node:test"
import { fileURLToPath } from "node:url"

const script = path.join(path.dirname(fileURLToPath(import.meta.url)), "init.mjs")
let root

beforeEach(() => {
  root = mkdtempSync(path.join(tmpdir(), "init-"))
})

afterEach(() => rmSync(root, { recursive: true, force: true }))

/** Claude Code must not be found, so that a test never installs anything on this machine. */
const run = (args, input = "") =>
  spawnSync("node", [script, ...args, root], { encoding: "utf8", input, env: { ...process.env, CLAUDE_BIN: "claude-is-not-here" } })

function files(contents) {
  for (const [name, text] of Object.entries(contents)) {
    mkdirSync(path.dirname(path.join(root, name)), { recursive: true })
    writeFileSync(path.join(root, name), typeof text === "string" ? text : JSON.stringify(text))
  }
}

const read = (file) => readFileSync(path.join(root, file), "utf8")
const shop = { "package.json": { scripts: { test: "exit 0" } }, "src/ui/a.js": "", "src/data/b.js": "", "src/services/payment.js": "" }

describe("init", () => {
  it("does not guess when it cannot ask", () => {
    files(shop)
    const { status, stderr } = run(["init"])
    assert.equal(status, 1)
    assert.match(stderr, /--yes/)
  })

  it("--dry-run shows everything and changes nothing", () => {
    files(shop)
    const { status, stdout } = run(["--dry-run"])
    assert.equal(status, 0)
    assert.match(stdout, /would \.claude\/verify\.json/)
    assert.match(stdout, /would install eslint, dependency-cruiser/)
    assert.match(stdout, /--forbid "src\/ui->src\/data: Go through src\/services\."/)
    assert.deepEqual(readdirSync(root).sort(), ["package.json", "src"])
  })

  it("--yes sets up without questions", () => {
    files(shop)
    const { status, stdout } = run(["--yes", "--only", "none"])
    assert.equal(status, 0, stdout)
    assert.deepEqual(JSON.parse(read(".claude/verify.json")).onStop.map(({ name }) => name), ["tests"])
  })

  it("leaves out a check that already fails, and says so", () => {
    files({ ...shop, "package.json": { scripts: { test: "exit 0", lint: "exit 1" } } })
    const { stdout } = run(["--yes", "--only", "none"])
    assert.match(stdout, /lint already fails today/)
    assert.deepEqual(JSON.parse(read(".claude/verify.json")).onStop.map(({ name }) => name), ["tests"])
  })

  it("becomes light when there is nothing to enforce", () => {
    files({ "package.json": {}, "src/a.js": "" })
    const { status, stdout } = run(["--yes", "--only", "none"])
    assert.equal(status, 0)
    assert.match(stdout, /the level becomes light/)
    assert.equal(existsSync(path.join(root, ".claude")), false)
  })

  it("asks everything, repeats a wrong answer, and applies only after the summary", () => {
    files(shop)
    const refused = run(["--interactive"], "wrong\nstandard\nmagic\nnone\nn\n")
    assert.match(refused.stdout, /Write standard or light/)
    assert.match(refused.stdout, /Choose from complexity/)
    assert.match(refused.stdout, /Nothing was changed/)
    assert.equal(existsSync(path.join(root, ".claude")), false)
    run(["--interactive"], "standard\nnone\ny\n")
    assert.equal(existsSync(path.join(root, ".claude/verify.json")), true)
  })

  it("changes nothing when the answers stop halfway", () => {
    files(shop)
    assert.equal(run(["--interactive"], "standard\n").status, 1)
    assert.deepEqual(readdirSync(root).sort(), ["package.json", "src"])
  })

  it("refuses an option that does not exist", () => {
    files(shop)
    assert.match(run(["--yess"]).stderr, /Unknown option: --yess/)
    assert.match(run(["--yes", "--only", "magic"]).stderr, /Unknown check: magic/)
  })
})

describe("doctor", () => {
  it("passes in a project that works, and fails when a check breaks", () => {
    files(shop)
    run(["--yes", "--only", "none"])
    assert.equal(run(["doctor"]).status, 0)
    files({ "package.json": { scripts: { test: "exit 1" } } })
    const { status, stdout } = run(["doctor"])
    assert.equal(status, 1)
    assert.match(stdout, /tests fails now, so the agent cannot finish/)
  })

  it("says what is missing before the setup", () => {
    files(shop)
    const { status, stdout } = run(["doctor"])
    assert.equal(status, 1)
    assert.match(stdout, /Nothing blocks the agent/)
  })
})

describe("remove", () => {
  it("undoes the setup and keeps what was there", () => {
    files({ ...shop, "CLAUDE.md": "My rules\n" })
    run(["--yes", "--only", "none"])
    assert.match(read("CLAUDE.md"), /proof-of-done:start/)
    assert.equal(run(["remove"]).status, 1)
    assert.equal(existsSync(path.join(root, ".claude/verify.json")), true)
    assert.equal(run(["remove", "--yes"]).status, 0)
    assert.equal(read("CLAUDE.md"), "My rules\n")
    assert.equal(existsSync(path.join(root, ".claude/verify.json")), false)
  })

  it("--checks also removes the limits, and only those it created", () => {
    files({ ...shop, "package.json": { scripts: { test: "exit 0", "check:complexity": "eslint" } }, "eslint.complexity.mjs": "", "knip.json": "{}" })
    run(["remove", "--checks", "--yes"])
    assert.equal(existsSync(path.join(root, "eslint.complexity.mjs")), false)
    assert.equal(existsSync(path.join(root, "knip.json")), true)
    assert.deepEqual(JSON.parse(read("package.json")).scripts, { test: "exit 0" })
  })
})
