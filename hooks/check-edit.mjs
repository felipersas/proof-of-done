/** PostToolUse (Edit|Write): checks only the edited file, so the agent hears about a mistake right away. */
import { spawnSync } from "node:child_process"
import { existsSync } from "node:fs"
import path from "node:path"
import { block, config, input, root, stopIfDuplicated } from "./lib.mjs"

stopIfDuplicated("check-edit.mjs")
const file = input.tool_input?.file_path
if (!config || !file) process.exit(0)

const insideProject = !path.relative(root, path.resolve(root, file)).startsWith("..")
if (!insideProject || !existsSync(path.resolve(root, file))) process.exit(0)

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

if (failures.length > 0) block(`Problems in ${file}:\n\n${failures.join("\n\n")}`)
