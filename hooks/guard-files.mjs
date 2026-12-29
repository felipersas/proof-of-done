/** PreToolUse (Edit|Write): the agent needs a person's approval to change the files that check its work. */
import path from "node:path"
import { askPerson, config, input, root, stopIfDuplicated } from "./lib.mjs"

stopIfDuplicated("guard-files.mjs")
const target = input.tool_input?.file_path ?? input.tool_input?.notebook_path
if (!config || !target) process.exit(0)

const file = path.relative(root, path.resolve(root, target)).split(path.sep).join("/").toLowerCase()
const own = /^\.claude\/(verify\.json|settings(\.local)?\.json|hooks\/.+)$/
const chosen = (config.protect ?? []).map((item) => item.toLowerCase().replace(/\/+$/, ""))

if (own.test(file)) askPerson(`${file} decides how this work is checked. Approve only if you want to change the checks.`)
if (chosen.some((item) => file === item || file.startsWith(`${item}/`))) askPerson(`${file} is protected in .claude/verify.json.`)
