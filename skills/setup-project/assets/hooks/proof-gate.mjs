/**
 * Stop: the session cannot end as "done" while a check fails.
 * After maxAttempts it lets the agent stop, and tells the person that the work is NOT VERIFIED.
 */
import { spawnSync } from "node:child_process"
import { existsSync, readFileSync } from "node:fs"
import path from "node:path"
import { block, config, fingerprint, git, input, problem, root, saveState, state, stopIfDuplicated, tellPerson } from "./lib.mjs"

stopIfDuplicated("proof-gate.mjs")
const wasConfigured = state.start !== undefined || state.passed !== undefined
if (!config && !wasConfigured) process.exit(0)

const CHECKERS =
  /^\.claude\/(verify\.json|settings(\.local)?\.json|hooks\/)|^\.github\/workflows\/|^\.husky\/|(^|\/)(eslint\.(config|complexity|types)\.|knip\.|\.jscpd|\.secretlint|\.?stryker\.(conf|config)\.|\.eslintrc|tsconfig[^/]*\.json$|(vitest|jest|playwright)\.config\.|pytest\.ini$|architecture\.json$|\.dependency-cruiser|\.importlinter$)/
const TESTS = /(^|\/)(tests?|__tests__|spec)\/|\.(test|spec)\.\w+$|_test\.\w+$|(^|\/)test_[^/]+$/
const BASELINES = /(^|\/)baselines?\/|[._-]baseline[^/]*\.json$|suppressions[^/]*\.json$/
const SWITCHES_OFF =
  /\b(it|test|describe|context|suite)\.(skip|only|todo)\s*\(|\bx(it|test|describe)\s*\(|@pytest\.mark\.(skip|xfail)|eslint-disable|@ts-(ignore|nocheck)|#\s*(noqa|type:\s*ignore)/
const PROSE = /\.(md|mdx|txt|rst)$/

/** Files that gained a line that turns a test, a lint rule or a type check off. */
function switchedOff(base) {
  const found = new Set()
  let file = null
  for (const line of (git("diff", "--no-renames", "--unified=0", base) ?? "").split("\n")) {
    if (line.startsWith("+++ ")) file = line.startsWith("+++ b/") ? line.slice(6) : null
    else if (file && line.startsWith("+") && !PROSE.test(file) && SWITCHES_OFF.test(line)) found.add(file)
  }
  return [...found].map((name) => `${name} (adds a line that switches a check off)`)
}

/** What this session changed or removed among the things that check the work. New files do not count. */
function weakened() {
  const base = state.base
  if (!base || git("cat-file", "-e", base) === null) return []
  const lines = (text) => (text ?? "").split("\n").filter(Boolean)
  const status = lines(git("diff", "--no-renames", "--name-status", base)).map((line) => line.split("\t"))
  const removed = new Map(lines(git("diff", "--no-renames", "--numstat", base)).map((line) => line.split("\t")).map(([, minus, file]) => [file, Number(minus)]))
  const found = status
    .filter(([kind, file]) => kind !== "A" && (CHECKERS.test(file) || BASELINES.test(file) || (TESTS.test(file) && (kind === "D" || removed.get(file) > 0))))
    .map(([kind, file]) => `${file} ${kind === "D" ? "(deleted)" : "(changed)"}`)
  found.push(...switchedOff(base))

  const scripts = (text) => {
    try {
      return JSON.stringify(JSON.parse(text).scripts ?? {})
    } catch {
      return null
    }
  }
  const before = git("show", `${base}:package.json`)
  const file = path.join(root, "package.json")
  if (before && existsSync(file) && scripts(before) !== scripts(readFileSync(file, "utf8"))) found.push("package.json (scripts changed)")
  return found
}

const current = fingerprint()
if (current && !state.attempts && (current === state.start || current === state.passed)) process.exit(0)

const { onStop = [], maxAttempts = 3 } = config ?? {}
const failures = []
if (problem === "missing") failures.push("[setup] .claude/verify.json was removed during this session. Restore it.")
else if (problem === "invalid") failures.push("[setup] .claude/verify.json is not valid JSON.")
else if (onStop.length === 0) failures.push("[setup] No checks are configured in .claude/verify.json, so nothing was verified.")

for (const { name, command, timeoutSeconds = 120 } of onStop) {
  const [program, ...args] = command
  const result = spawnSync(program, args, { cwd: root, encoding: "utf8", timeout: timeoutSeconds * 1000, maxBuffer: 64 * 1024 * 1024 })
  if (result.status === 0) continue
  const reason = result.error?.code === "ETIMEDOUT" ? `timed out after ${timeoutSeconds}s` : (result.error?.message ?? "failed")
  failures.push(`[${name}] ${reason}\n${`${result.stdout ?? ""}${result.stderr ?? ""}`.slice(-3000)}`)
}

if (failures.length === 0) {
  const changes = weakened()
  const warning = changes.join(", ")
  const isNew = warning !== "" && warning !== state.warned
  saveState({ passed: fingerprint(), attempts: 0, warned: warning })
  if (isNew) tellPerson(`Checks passed, but this session changed what does the checking. Review: ${warning}`)
  process.exit(0)
}

const attempts = (input.stop_hook_active ? (state.attempts ?? 0) : 0) + 1
saveState({ attempts })

if (attempts > maxAttempts) {
  tellPerson(`NOT VERIFIED after ${maxAttempts} attempts: ${failures.map((failure) => failure.split("\n")[0]).join("; ")}`)
}

block(
  `Not done yet (attempt ${attempts} of ${maxAttempts}). Fix the cause, not the check. ` +
    `If you cannot, say clearly that the work is not verified and why.\n\n${failures.join("\n\n")}`,
)
