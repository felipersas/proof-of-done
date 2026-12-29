import assert from "node:assert/strict"
import { spawnSync } from "node:child_process"
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import path from "node:path"
import { afterEach, beforeEach, describe, it } from "node:test"
import { fileURLToPath } from "node:url"

const here = path.dirname(fileURLToPath(import.meta.url))
let root
let session = 0

const git = (...args) => spawnSync("git", ["-c", "user.name=test", "-c", "user.email=test@example.com", ...args], { cwd: root, encoding: "utf8" })

function files(contents) {
  for (const [name, text] of Object.entries(contents)) {
    mkdirSync(path.dirname(path.join(root, name)), { recursive: true })
    writeFileSync(path.join(root, name), typeof text === "string" ? text : JSON.stringify(text))
  }
}

function commit() {
  git("add", ".")
  git("commit", "-qm", "change")
}

beforeEach(() => {
  root = mkdtempSync(path.join(tmpdir(), "proof-of-done-"))
  session += 1
  git("init", "-q")
  configure({ onStop: [] })
  commit()
})

afterEach(() => rmSync(root, { recursive: true, force: true }))

function hook(name, input, env = {}) {
  return spawnSync("node", [path.join(here, name)], {
    cwd: root,
    encoding: "utf8",
    env: { ...process.env, CLAUDE_PROJECT_DIR: root, CLAUDE_PLUGIN_ROOT: "", ...env },
    input: JSON.stringify({ session_id: `test-${process.pid}-${session}`, cwd: root, ...input }),
  })
}

function configure(config) {
  files({ ".claude/verify.json": config })
}

const decision = (result) => (result.stdout ? JSON.parse(result.stdout).hookSpecificOutput?.permissionDecision : undefined)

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
    'git push origin "main"',
    "git -C ../other push --force",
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

describe("guard-command, by project", () => {
  const run = (command) => hook("guard-command.mjs", { tool_input: { command } })

  it("blocks what the project chose, with its message", () => {
    configure({ block: [{ contains: "prisma db push", message: "Create a migration instead." }] })
    const result = run("npx  prisma db push --force-reset")
    assert.equal(result.status, 2)
    assert.match(result.stderr, /Create a migration instead/)
    assert.equal(run("npx prisma generate").status, 0)
  })

  for (const command of [
    "echo '{}' > .claude/verify.json",
    "rm .claude/verify.json",
    "sed -i 's/3/99/' .claude/verify.json",
    "git checkout main -- .claude/hooks/proof-gate.mjs",
  ]) {
    it(`asks a person before: ${command}`, () => assert.equal(decision(run(command)), "ask"))
  }

  for (const command of ["cat .claude/verify.json", "cat .claude/verify.json 2>/dev/null", "ls .claude/hooks"]) {
    it(`lets the agent read: ${command}`, () => assert.equal(run(command).stdout, ""))
  }
})

describe("guard-files", () => {
  const edit = (file) => decision(hook("guard-files.mjs", { tool_input: { file_path: path.join(root, file) } }))

  it("asks a person before changing the files that check the work", () => {
    for (const file of [".claude/verify.json", ".claude/settings.json", ".claude/hooks/proof-gate.mjs", ".claude/Verify.json"]) {
      assert.equal(edit(file), "ask", file)
    }
  })

  it("protects what the project chose, and nothing else", () => {
    configure({ protect: [".github/workflows/"] })
    assert.equal(edit(".github/workflows/ci.yml"), "ask")
    assert.equal(edit(".github/workflows-old.md"), undefined)
    assert.equal(edit("src/app.js"), undefined)
  })
})

describe("projects without .claude/verify.json", () => {
  it("are left alone", () => {
    rmSync(path.join(root, ".claude"), { recursive: true })
    assert.equal(hook("guard-command.mjs", { tool_input: { command: "git push --force" } }).status, 0)
    assert.equal(hook("guard-files.mjs", { tool_input: { file_path: ".claude/settings.json" } }).stdout, "")
    assert.equal(hook("session-start.mjs", {}).status, 0)
    assert.equal(hook("proof-gate.mjs", {}).status, 0)
  })
})

describe("projects with their own copy of the hooks", () => {
  it("do not run the plugin version as well", () => {
    files({ ".claude/settings.json": { hooks: "node .claude/hooks/guard-command.mjs" } })
    const input = { tool_input: { command: "git push --force" } }
    assert.equal(hook("guard-command.mjs", input, { CLAUDE_PLUGIN_ROOT: "/plugin" }).status, 0)
    assert.equal(hook("guard-command.mjs", input).status, 2)
  })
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

  it("checks again when the content goes back after a failure", () => {
    configure({ onStop: [{ name: "tests", command: fails }] })
    commit()
    hook("session-start.mjs", {})
    files({ "new.js": "1" })
    assert.equal(stop().status, 2)
    rmSync(path.join(root, "new.js"))
    assert.equal(stop(true).status, 2)
  })
})

describe("proof-gate, compared with the start of the session", () => {
  const stop = () => hook("proof-gate.mjs", { stop_hook_active: false })
  const message = (result) => (result.stdout ? JSON.parse(result.stdout).systemMessage : undefined)

  function start(extra = {}, onStop = [{ name: "tests", command: passes }]) {
    files({ ".claude/verify.json": { onStop }, ...extra })
    commit()
    hook("session-start.mjs", {})
  }

  it("does not run anything when nothing changed", () => {
    start({}, [{ name: "tests", command: fails }])
    assert.equal(stop().status, 0)
    files({ "src/a.js": "1" })
    assert.equal(stop().status, 2)
  })

  it("does not lose the starting point when the session resumes", () => {
    start({}, [{ name: "tests", command: fails }])
    files({ "src/a.js": "1" })
    hook("session-start.mjs", {})
    assert.equal(stop().status, 2)
  })

  it("tells the person when an existing test was changed or deleted, even after a commit", () => {
    start({ "test/a.test.js": "one\ntwo\n", "test/b.test.js": "one\n" })
    files({ "test/a.test.js": "one\n" })
    rmSync(path.join(root, "test/b.test.js"))
    commit()
    assert.match(message(stop()), /test\/a\.test\.js \(changed\), test\/b\.test\.js \(deleted\)/)
  })

  it("does not complain about new tests or added cases", () => {
    start({ "test/a.test.js": "one\n" })
    files({ "test/a.test.js": "one\ntwo\n", "test/new.test.js": "one\n" })
    assert.equal(message(stop()), undefined)
  })

  it("tells the person about CI, lint and package scripts", () => {
    start({ ".github/workflows/ci.yml": "a", "eslint.config.mjs": "a", "package.json": { scripts: { test: "node --test" }, version: "1" } })
    files({ ".github/workflows/ci.yml": "b", "eslint.config.mjs": "b", "package.json": { scripts: { test: "true" }, version: "1" } })
    const text = message(stop())
    assert.match(text, /ci\.yml/)
    assert.match(text, /eslint\.config/)
    assert.match(text, /package\.json \(scripts changed\)/)
  })

  for (const file of ["eslint-suppressions.json", "test/architecture/baselines/layers.json", "types.baseline.json"]) {
    it(`tells the person when accepted problems grow in ${file}`, () => {
      start({ [file]: "[]" })
      files({ [file]: '["one more accepted problem"]' })
      assert.ok(message(stop())?.includes(file))
    })
  }

  for (const [file, line] of [
    ["test/total.test.js", "it.skip('refunds', () => {})"],
    ["test/total.test.js", "it.only('adds', () => {})"],
    ["src/total.js", "// eslint-disable-next-line no-eval"],
    ["src/total.ts", "// @ts-ignore"],
    ["test_total.py", "@pytest.mark.skip"],
  ]) {
    it(`tells the person when a line that switches a check off is added: ${line}`, () => {
      start({ [file]: "one\n" })
      files({ [file]: `one\n${line}\n` })
      assert.match(message(stop()) ?? "", /switches a check off/)
    })
  }

  it("does not mistake prose or ordinary code for a switched off check", () => {
    start({ "notes.md": "one\n", "src/total.js": "one\n" })
    files({ "notes.md": "one\nNever add eslint-disable or .skip(\n", "src/total.js": "one\nqueue.skip(2)\n" })
    assert.equal(message(stop()), undefined)
  })

  it("ignores a new dependency in package.json", () => {
    start({ "package.json": { scripts: { test: "x" } } })
    files({ "package.json": { scripts: { test: "x" }, dependencies: { a: "1" } } })
    assert.equal(message(stop()), undefined)
  })

  it("says it once, not at every stop", () => {
    start({ "test/a.test.js": "one\ntwo\n" })
    files({ "test/a.test.js": "one\n" })
    assert.match(message(stop()), /Review/)
    files({ "src/a.js": "1" })
    assert.equal(message(stop()), undefined)
  })

  it("does not accept removing or breaking verify.json", () => {
    start()
    files({ ".claude/verify.json": "{ broken" })
    assert.match(stop().stderr, /not valid JSON/)
    rmSync(path.join(root, ".claude/verify.json"))
    assert.match(stop().stderr, /was removed during this session/)
  })

  it("always checks outside git", () => {
    rmSync(path.join(root, ".git"), { recursive: true })
    configure({ onStop: [{ name: "tests", command: fails }] })
    hook("session-start.mjs", {})
    assert.equal(stop().status, 2)
  })
})
