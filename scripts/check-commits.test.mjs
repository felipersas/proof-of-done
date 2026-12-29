import assert from "node:assert/strict"
import { execFileSync, spawnSync } from "node:child_process"
import { mkdtempSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import path from "node:path"
import { describe, it } from "node:test"
import { fileURLToPath } from "node:url"

const script = path.join(path.dirname(fileURLToPath(import.meta.url)), "check-commits.mjs")
const folder = mkdtempSync(path.join(tmpdir(), "commits-"))
const check = (target) => spawnSync(process.execPath, [script, target], { cwd: folder, encoding: "utf8" })
const message = (text) => {
  const file = path.join(folder, "MESSAGE")
  writeFileSync(file, text)
  return check(file).status
}

describe("check-commits", () => {
  for (const text of ["feat: add a check", "fix(add-checks): read the folder", "feat(api)!: remove the old command", "# comment\n\ndocs: explain it\n\nbody", 'Revert "feat: add a check"']) {
    it(`accepts ${JSON.stringify(text)}`, () => assert.equal(message(text), 0))
  }
  for (const text of ["Add a check", "feat add a check", "feat:add a check", "feat: ", "feature: add a check", "Feat: add a check", ""]) {
    it(`refuses ${JSON.stringify(text)}`, () => assert.equal(message(text), 1))
  }

  it("reads only the commits in the range", () => {
    const git = (...args) => execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@t", "-c", "core.hooksPath=/dev/null", ...args], { cwd: folder })
    git("init", "-q")
    for (const text of ["Old message", "feat: good", "Bad message"]) git("commit", "-q", "--allow-empty", "-m", text)
    assert.equal(check("HEAD~2..HEAD~1").status, 0)
    const { status, stderr } = check("HEAD~2..HEAD")
    assert.equal(status, 1)
    assert.match(stderr, /Bad message/)
    assert.doesNotMatch(stderr, /Old message/)
  })
})
