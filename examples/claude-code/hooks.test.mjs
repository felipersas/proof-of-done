import assert from "node:assert/strict"
import { spawnSync } from "node:child_process"
import { cpSync, mkdtempSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import path from "node:path"
import { afterEach, beforeEach, describe, it } from "node:test"
import { fileURLToPath } from "node:url"

const here = path.dirname(fileURLToPath(import.meta.url))
let root
let session = 0

beforeEach(() => {
  root = mkdtempSync(path.join(tmpdir(), "proof-of-done-"))
  session += 1
  cpSync(path.join(here, ".claude"), path.join(root, ".claude"), { recursive: true })
  const git = (...args) => spawnSync("git", args, { cwd: root })
  git("init", "-q")
  git("add", ".")
  git("-c", "user.name=test", "-c", "user.email=test@example.com", "commit", "-qm", "start")
})

afterEach(() => rmSync(root, { recursive: true, force: true }))

function hook(name, input) {
  return spawnSync("node", [path.join(root, ".claude/hooks", name)], {
    cwd: root,
    encoding: "utf8",
    env: { ...process.env, CLAUDE_PROJECT_DIR: root },
    input: JSON.stringify({ session_id: `test-${process.pid}-${session}`, cwd: root, ...input }),
  })
}

function configure(config) {
  writeFileSync(path.join(root, ".claude/verify.json"), JSON.stringify(config))
}

const passes = ["node", "-e", ""]
const fails = ["node", "-e", "console.error('expected 2, got 3'); process.exit(1)"]

describe("guard-command", () => {
  const run = (command) => hook("guard-command.mjs", { tool_input: { command } })

  for (const command of [
    "git push --force origin feature",
    "git push -f",
    "git push origin +feature",
    "git push origin main",
    "git push origin HEAD:main",
    "npm test && git push origin main",
    "git commit --no-verify -m 'x'",
    "git reset --hard HEAD~1",
    "git clean -fd",
    "rm -rf /",
    "rm -rf ~",
    "rm -r -f .",
  ]) {
    it(`blocks: ${command}`, () => {
      const result = run(command)
      assert.equal(result.status, 2)
      assert.match(result.stderr, /Blocked/)
    })
  }

  for (const command of [
    "git push origin feature",
    "git push --force-with-lease origin feature",
    "git push -u origin fix-main-menu",
    'git commit -m "explain why git push --force is blocked"',
    "rm -rf ./dist",
    "npm test",
  ]) {
    it(`allows: ${command}`, () => assert.equal(run(command).status, 0))
  }
})

describe("check-edit", () => {
  const edit = (file) => hook("check-edit.mjs", { tool_input: { file_path: path.join(root, file) } })

  it("returns the error to the agent when the edited file has a problem", () => {
    configure({ onEdit: [{ extensions: [".js"], command: ["node", "--check"] }] })
    writeFileSync(path.join(root, "broken.js"), "const = 1")
    const result = edit("broken.js")
    assert.equal(result.status, 2)
    assert.match(result.stderr, /SyntaxError/)
  })

  it("passes a correct file and ignores other extensions", () => {
    configure({ onEdit: [{ extensions: [".js"], command: ["node", "--check"] }] })
    writeFileSync(path.join(root, "ok.js"), "const a = 1")
    writeFileSync(path.join(root, "notes.md"), "const = 1")
    assert.equal(edit("ok.js").status, 0)
    assert.equal(edit("notes.md").status, 0)
  })
})

describe("proof-gate", () => {
  const stop = (active = false) => hook("proof-gate.mjs", { stop_hook_active: active })

  it("lets the session end when every check passes", () => {
    configure({ onStop: [{ name: "tests", command: passes }] })
    assert.equal(stop().status, 0)
  })

  it("blocks with exit code 2 and shows the failure, even though the check exits with 1", () => {
    configure({ onStop: [{ name: "tests", command: fails }] })
    const result = stop()
    assert.equal(result.status, 2)
    assert.match(result.stderr, /\[tests\] failed/)
    assert.match(result.stderr, /expected 2, got 3/)
  })

  it("stops blocking after the limit and reports NOT VERIFIED", () => {
    configure({ maxAttempts: 2, onStop: [{ name: "tests", command: fails }] })
    assert.equal(stop().status, 2)
    assert.equal(stop(true).status, 2)
    const last = stop(true)
    assert.equal(last.status, 0)
    assert.match(JSON.parse(last.stdout).systemMessage, /NOT VERIFIED/)
  })

  it("starts counting again on a new request", () => {
    configure({ maxAttempts: 1, onStop: [{ name: "tests", command: fails }] })
    stop()
    assert.equal(stop(true).status, 0)
    assert.equal(stop(false).status, 2)
  })

  it("does not repeat checks for the same content, and checks again after a change", () => {
    configure({
      onStop: [{ name: "file", command: ["node", "-e", "process.exit(require('fs').existsSync('bad') ? 1 : 0)"] }],
    })
    assert.equal(stop().status, 0)
    assert.equal(stop().status, 0)
    writeFileSync(path.join(root, "bad"), "")
    assert.equal(stop().status, 2)
  })

  it("does not accept an empty list of checks", () => {
    configure({ onStop: [] })
    const result = stop()
    assert.equal(result.status, 2)
    assert.match(result.stderr, /nothing was verified/)
  })

  it("treats a missing program as a failure", () => {
    configure({ onStop: [{ name: "tests", command: ["program-that-does-not-exist"] }] })
    assert.equal(stop().status, 2)
  })

  it("treats a timeout as a failure", () => {
    configure({
      onStop: [{ name: "slow", command: ["node", "-e", "setTimeout(() => {}, 5000)"], timeoutSeconds: 0.3 }],
    })
    const result = stop()
    assert.equal(result.status, 2)
    assert.match(result.stderr, /timed out/)
  })
})
