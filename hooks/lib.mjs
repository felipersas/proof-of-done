/** Shared by the hooks. They act only in projects that have .claude/verify.json. */
import { spawnSync } from "node:child_process"
import { createHash } from "node:crypto"
import { existsSync, readFileSync, statSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import path from "node:path"

export const input = JSON.parse(readFileSync(0, "utf8"))
export const root = process.env.CLAUDE_PROJECT_DIR ?? input.cwd ?? process.cwd()

const configPath = path.join(root, ".claude/verify.json")
const configText = existsSync(configPath) ? readFileSync(configPath, "utf8") : null

function parseConfig() {
  if (configText === null) return { config: null, problem: "missing" }
  try {
    return { config: JSON.parse(configText), problem: null }
  } catch {
    return { config: {}, problem: "invalid" }
  }
}

export const { config, problem } = parseConfig()

/** A project that keeps its own copy of a hook runs that copy, not the one from the plugin. */
export function stopIfDuplicated(name) {
  const settings = path.join(root, ".claude/settings.json")
  if (!process.env.CLAUDE_PLUGIN_ROOT || !existsSync(settings)) return
  if (readFileSync(settings, "utf8").includes(`.claude/hooks/${name}`)) process.exit(0)
}

export function git(...args) {
  const result = spawnSync("git", args, { cwd: root, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 })
  return result.status === 0 ? result.stdout : null
}

/** Identifies the current content of the project. Null outside git, where nothing can be skipped. */
export function fingerprint() {
  if (git("rev-parse", "--is-inside-work-tree") === null) return null
  const hash = createHash("sha256").update(configText ?? "none")
  hash.update(git("rev-parse", "HEAD") ?? "").update(git("diff", "HEAD", "--binary") ?? git("diff", "--binary") ?? "")
  for (const file of (git("ls-files", "--others", "--exclude-standard", "-z") ?? "").split("\0").filter(Boolean)) {
    const full = path.join(root, file)
    hash.update(file)
    if (existsSync(full) && statSync(full).isFile()) hash.update(readFileSync(full))
  }
  return hash.digest("hex")
}

const session = createHash("sha256").update(`${root}:${input.session_id}`).digest("hex").slice(0, 16)
const statePath = path.join(tmpdir(), `proof-of-done-${session}.json`)

export const state = existsSync(statePath) ? JSON.parse(readFileSync(statePath, "utf8")) : {}
export const saveState = (changes) => writeFileSync(statePath, JSON.stringify(Object.assign(state, changes)))

export function block(message) {
  process.stderr.write(`${message}\n`)
  process.exit(2)
}

export function askPerson(reason) {
  const hookSpecificOutput = { hookEventName: "PreToolUse", permissionDecision: "ask", permissionDecisionReason: reason }
  process.stdout.write(JSON.stringify({ hookSpecificOutput }))
  process.exit(0)
}

export function tellPerson(systemMessage) {
  process.stdout.write(JSON.stringify({ systemMessage }))
  process.exit(0)
}
