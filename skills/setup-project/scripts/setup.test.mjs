import assert from "node:assert/strict"
import { spawnSync } from "node:child_process"
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import path from "node:path"
import { afterEach, beforeEach, describe, it } from "node:test"
import { fileURLToPath } from "node:url"

const script = path.join(path.dirname(fileURLToPath(import.meta.url)), "setup.mjs")
let root

beforeEach(() => {
  root = mkdtempSync(path.join(tmpdir(), "setup-project-"))
})

afterEach(() => rmSync(root, { recursive: true, force: true }))

const read = (file) => readFileSync(path.join(root, file), "utf8")
const json = (file) => JSON.parse(read(file))
const run = (...args) => spawnSync("node", [script, args[0], root, ...args.slice(1)], { encoding: "utf8" })

function files(contents) {
  for (const [name, text] of Object.entries(contents)) {
    mkdirSync(path.dirname(path.join(root, name)), { recursive: true })
    writeFileSync(path.join(root, name), typeof text === "string" ? text : JSON.stringify(text))
  }
}

const node = (scripts) => ({ "package.json": { scripts } })

describe("inspect", () => {
  it("shows what exists and what is missing", () => {
    files({ ...node({ test: "node --test" }), "tsconfig.json": "{}" })
    const { stdout, status } = run("inspect")
    assert.equal(status, 0)
    assert.match(stdout, /Tests \| yes: npm run test/)
    assert.match(stdout, /Type check \| yes: npx tsc --noEmit/)
    assert.match(stdout, /Lint \| missing/)
  })

  it("does not take the npm placeholder for a test", () => {
    files(node({ test: 'echo "Error: no test specified" && exit 1' }))
    assert.match(run("inspect").stdout, /Tests \| missing/)
  })

  it("uses the package manager of the project", () => {
    files({ ...node({ test: "vitest" }), "pnpm-lock.yaml": "" })
    assert.match(run("inspect").stdout, /Tests \| yes: pnpm run test/)
  })

  it("recognizes a Python project", () => {
    files({ "pyproject.toml": "[tool.ruff]\n[tool.pytest.ini_options]" })
    const { stdout } = run("inspect")
    assert.match(stdout, /yes: ruff check \./)
    assert.match(stdout, /yes: pytest -q/)
  })
})

describe("apply", () => {
  it("changes nothing without --write", () => {
    files(node({ test: "node --test" }))
    const { stdout } = run("apply", "--level", "standard")
    assert.match(stdout, /Nothing was changed/)
    assert.equal(existsSync(path.join(root, ".claude")), false)
    assert.equal(existsSync(path.join(root, "CLAUDE.md")), false)
  })

  it("light only adds the instructions", () => {
    files(node({ test: "node --test" }))
    run("apply", "--level", "light", "--write")
    assert.match(read("CLAUDE.md"), /define-done/)
    assert.equal(existsSync(path.join(root, ".claude")), false)
  })

  it("standard uses the hooks of the plugin, without copying them", () => {
    files(node({ test: "exit 1" }))
    run("apply", "--level", "standard", "--write")
    assert.equal(existsSync(path.join(root, ".claude/hooks")), false)
    assert.equal(json(".claude/settings.json").hooks, undefined)
    const gate = spawnSync("node", [path.join(path.dirname(script), "../../../hooks/proof-gate.mjs")], {
      encoding: "utf8",
      env: { ...process.env, CLAUDE_PROJECT_DIR: root, CLAUDE_PLUGIN_ROOT: "/plugin" },
      input: JSON.stringify({ session_id: `${root}-plugin`, cwd: root }),
    })
    assert.equal(gate.status, 2)
  })

  it("updates its own section and keeps the text around it", () => {
    files({ ...node({ test: "x" }), "CLAUDE.md": "Before\n\n<!-- proof-of-done:start -->\nold\n<!-- proof-of-done:end -->\n\nAfter\n" })
    run("apply", "--level", "light", "--write")
    const text = read("CLAUDE.md")
    assert.match(text, /^Before\n\n<!-- proof-of-done:start -->/)
    assert.match(text, /fix-bug/)
    assert.doesNotMatch(text, /\nold\n/)
    assert.match(text, /<!-- proof-of-done:end -->\n\nAfter\n$/)
  })

  it("copied hooks really block", () => {
    files(node({ test: "exit 1" }))
    assert.equal(run("apply", "--level", "standard", "--copy-hooks", "--write").status, 0)
    const gate = spawnSync("node", [path.join(root, ".claude/hooks/proof-gate.mjs")], {
      encoding: "utf8",
      env: { ...process.env, CLAUDE_PROJECT_DIR: root },
      input: JSON.stringify({ session_id: root, cwd: root, stop_hook_active: false }),
    })
    assert.equal(gate.status, 2)
    assert.match(gate.stderr, /\[tests\] failed/)
  })

  it("keeps the settings and instructions that already exist", () => {
    const mine = { hooks: [{ type: "command", command: "my-hook" }] }
    files({
      ...node({ test: "node --test" }),
      "CLAUDE.md": "# My project\n\nMy rule.\n",
      ".claude/settings.json": { model: "opus", permissions: { allow: ["Bash(npm test)"], deny: ["Read(./private/**)"] }, hooks: { Stop: [mine] } },
    })
    run("apply", "--level", "standard", "--copy-hooks", "--write")
    const settings = json(".claude/settings.json")
    assert.equal(settings.model, "opus")
    assert.deepEqual(settings.permissions.allow, ["Bash(npm test)"])
    assert.ok(settings.permissions.deny.includes("Read(./private/**)"))
    assert.deepEqual(settings.hooks.Stop[0], mine)
    assert.match(JSON.stringify(settings.hooks.Stop[1]), /proof-gate/)
    assert.match(read("CLAUDE.md"), /^# My project\n\nMy rule\.\n\n<!-- proof-of-done:start -->/)
  })

  it("does nothing the second time", () => {
    files(node({ test: "node --test" }))
    run("apply", "--level", "standard", "--write")
    const before = [read("CLAUDE.md"), read(".claude/settings.json"), read(".claude/verify.json")]
    assert.match(run("apply", "--level", "standard", "--write").stdout, /already set up/)
    assert.deepEqual([read("CLAUDE.md"), read(".claude/settings.json"), read(".claude/verify.json")], before)
  })

  it("uses AGENTS.md when it is the only one", () => {
    files({ ...node({ test: "node --test" }), "AGENTS.md": "# Agents\n" })
    run("apply", "--level", "light", "--write")
    assert.match(read("AGENTS.md"), /define-done/)
    assert.equal(existsSync(path.join(root, "CLAUDE.md")), false)
  })

  it("refuses to enforce when there is nothing to check", () => {
    files(node({}))
    const result = run("apply", "--level", "standard", "--write")
    assert.equal(result.status, 1)
    assert.match(result.stderr, /nothing to enforce/)
    assert.equal(existsSync(path.join(root, "CLAUDE.md")), false)
  })

  it("stops at broken settings without changing anything", () => {
    files({ ...node({ test: "node --test" }), ".claude/settings.json": "{ broken" })
    const result = run("apply", "--level", "standard", "--write")
    assert.equal(result.status, 1)
    assert.match(result.stderr, /not valid JSON/)
    assert.equal(read(".claude/settings.json"), "{ broken")
    assert.equal(existsSync(path.join(root, "CLAUDE.md")), false)
  })
})
