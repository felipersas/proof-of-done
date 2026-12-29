/** Fails when a commit message does not follow Conventional Commits. Receives a range (a..b) or the file Git passes to commit-msg. */
import { execFileSync } from "node:child_process"
import { existsSync, readFileSync } from "node:fs"

const TYPES = ["feat", "fix", "docs", "refactor", "perf", "test", "build", "ci", "chore", "style", "revert"]
const FORMAT = new RegExp(`^(${TYPES.join("|")})(\\([a-z0-9][a-z0-9./-]*\\))?!?: \\S.*$`)
const FROM_GIT = /^(Merge |Revert ")/

const target = process.argv[2]
if (!target) {
  console.error("Use: node scripts/check-commits.mjs <range or message file>")
  process.exit(2)
}

const subjects = existsSync(target)
  ? [readFileSync(target, "utf8").split("\n").find((line) => line.trim() && !line.startsWith("#")) ?? ""]
  : execFileSync("git", ["log", "--no-merges", "--format=%s", "--end-of-options", target], { encoding: "utf8" }).split("\n").filter(Boolean)

const wrong = subjects.filter((subject) => !FORMAT.test(subject) && !FROM_GIT.test(subject))
if (wrong.length > 0) {
  console.error(`Not a Conventional Commit:\n${wrong.map((subject) => `  ${subject}`).join("\n")}\n
Use:     type(optional scope): what changed
Types:   ${TYPES.join(", ")}
Example: feat(add-checks): find copied code`)
  process.exit(1)
}
console.log(`${subjects.length} commit messages checked.`)
