/** PostToolUse (Edit|Write): checks only the edited file, so the agent hears about a mistake right away. */
import { spawnSync } from "node:child_process"
import { existsSync, readFileSync } from "node:fs"
import path from "node:path"

const input = JSON.parse(readFileSync(0, "utf8"))
const root = process.env.CLAUDE_PROJECT_DIR ?? input.cwd ?? process.cwd()
const file = input.tool_input?.file_path

const insideProject = file && !path.relative(root, path.resolve(root, file)).startsWith("..")
if (!insideProject || !existsSync(path.resolve(root, file))) process.exit(0)

const config = JSON.parse(readFileSync(path.join(root, ".claude/verify.json"), "utf8"))
const failures = []

for (const { extensions, command } of config.onEdit ?? []) {
  if (!extensions.includes(path.extname(file))) continue
  const [program, ...args] = command
  const result = spawnSync(program, [...args, file], { cwd: root, encoding: "utf8", timeout: 50_000 })
  if (result.status !== 0) {
    const reason = result.error?.message ?? ""
    failures.push(`${command.join(" ")}\n${reason}${result.stdout ?? ""}${result.stderr ?? ""}`.slice(-4000))
  }
}

if (failures.length > 0) {
  process.stderr.write(`Problems in ${file}:\n\n${failures.join("\n\n")}\n`)
  process.exit(2)
}
