/**
 * Stop: the session cannot end as "done" while a check fails.
 * After maxAttempts it lets the agent stop, and tells the person that the work is NOT VERIFIED.
 */
import { spawnSync } from "node:child_process"
import { createHash } from "node:crypto"
import { existsSync, readFileSync, statSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import path from "node:path"

const input = JSON.parse(readFileSync(0, "utf8"))
const root = process.env.CLAUDE_PROJECT_DIR ?? input.cwd ?? process.cwd()

function git(...args) {
  return spawnSync("git", args, { cwd: root, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 }).stdout ?? ""
}

/** Changes whenever the commit, a tracked file or an untracked file changes, or the checks themselves do. */
function fingerprint(configText) {
  const hash = createHash("sha256").update(configText).update(git("rev-parse", "HEAD")).update(git("diff", "HEAD", "--binary"))
  for (const file of git("ls-files", "--others", "--exclude-standard", "-z").split("\0").filter(Boolean)) {
    const full = path.join(root, file)
    hash.update(file)
    if (existsSync(full) && statSync(full).isFile()) hash.update(readFileSync(full))
  }
  return hash.digest("hex")
}

function block(message) {
  process.stderr.write(`${message}\n`)
  process.exit(2)
}

const configPath = path.join(root, ".claude/verify.json")
const configText = existsSync(configPath) ? readFileSync(configPath, "utf8") : "{}"
const { onStop = [], maxAttempts = 3 } = JSON.parse(configText)

const session = createHash("sha256").update(`${root}:${input.session_id}`).digest("hex").slice(0, 16)
const statePath = path.join(tmpdir(), `proof-gate-${session}.json`)
const state = existsSync(statePath) ? JSON.parse(readFileSync(statePath, "utf8")) : {}

const current = fingerprint(configText)
if (onStop.length > 0 && state.passed === current) process.exit(0)

const failures = []
if (onStop.length === 0) failures.push("No checks are configured in .claude/verify.json, so nothing was verified.")

for (const { name, command, timeoutSeconds = 120 } of onStop) {
  const [program, ...args] = command
  const result = spawnSync(program, args, {
    cwd: root,
    encoding: "utf8",
    timeout: timeoutSeconds * 1000,
    maxBuffer: 64 * 1024 * 1024,
  })
  if (result.status === 0) continue
  const reason = result.error?.code === "ETIMEDOUT" ? `timed out after ${timeoutSeconds}s` : (result.error?.message ?? "failed")
  failures.push(`[${name}] ${reason}\n${`${result.stdout ?? ""}${result.stderr ?? ""}`.slice(-3000)}`)
}

if (failures.length === 0) {
  writeFileSync(statePath, JSON.stringify({ passed: fingerprint(configText) }))
  process.exit(0)
}

const attempts = (input.stop_hook_active ? (state.attempts ?? 0) : 0) + 1
writeFileSync(statePath, JSON.stringify({ attempts }))

if (attempts > maxAttempts) {
  const names = failures.map((failure) => failure.split("\n")[0]).join("; ")
  process.stdout.write(JSON.stringify({ systemMessage: `NOT VERIFIED after ${maxAttempts} attempts: ${names}` }))
  process.exit(0)
}

block(
  `Not done yet (attempt ${attempts} of ${maxAttempts}). Fix the cause, not the check. ` +
    `If you cannot, say clearly that the work is not verified and why.\n\n${failures.join("\n\n")}`,
)
