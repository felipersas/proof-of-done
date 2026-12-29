/**
 * PreToolUse (Bash): blocks commands that are hard to undo or that skip the checks.
 * This is fast feedback, not a security boundary: a script can hide a command from it.
 */
import { askPerson, block, config, input, stopIfDuplicated } from "./lib.mjs"

stopIfDuplicated("guard-command.mjs")
if (!config) process.exit(0)

const RULES = [
  {
    test: /^git\s+push\b.*(\s--force(?!-with-lease)|\s-\w*f\w*(\s|$)|\s\+\S)/,
    message: "Force push rewrites shared history. Push a new commit instead.",
  },
  {
    test: /^git\s+push\b.*[\s:](main|master)(\s|$)/,
    message: "Do not push to the main branch. Push your own branch and open a pull request.",
  },
  {
    test: /^git\s+(commit|push|merge)\b.*\s--no-verify\b/,
    message: "Do not skip the git hooks. Fix what they reported.",
  },
  {
    test: /^git\s+(reset\s+.*--hard|clean\s+-\w*f)/,
    message: "This discards uncommitted work. Commit it to a branch first, or ask the person.",
  },
  {
    test: /^(sudo\s+)?rm\s+(-\S+\s+)*-\w*[rR]\w*\s+(-\S+\s+)*(\/|~|\$HOME|\.\.?)\/?\*?(\s|$)/,
    message: "This deletes a whole directory tree. Name the exact folder to remove.",
  },
]

const CHECK_FILES = /\.claude\/(verify\.json|settings(\.local)?\.json|hooks\b)/
const WRITES = />|\b(rm|mv|cp|tee|truncate|ln|dd|python3?)\b|\bsed\b.*\s-i|\bperl\b.*\s-\w*i|\bnode\s+(-e|--eval)\b|\bgit\s+(checkout|restore|rm)\b/

/** Quoted sentences are removed, so that a commit message is not read as a command. Quoted words stay. */
function segments(command) {
  return command
    .replace(/'([^']*)'|"((?:\\.|[^"\\])*)"/g, (_, single, double) => (/[\s;|&]/.test(single ?? double) ? '""' : (single ?? double)))
    .split(/&&|\|\||[;|\n&]/)
    .map((segment) => segment.trim().replace(/\s+/g, " ").replace(/^git( -C \S+| -c \S+)+/, "git"))
    .filter(Boolean)
}

const command = input.tool_input?.command ?? ""
const custom = (config.block ?? []).map(({ contains, message }) => ({ contains: contains.replace(/\s+/g, " "), message }))

for (const segment of segments(command)) {
  const rule = RULES.find(({ test }) => test.test(segment)) ?? custom.find(({ contains }) => segment.includes(contains))
  if (rule) block(`Blocked: ${segment}\n${rule.message ?? "This project does not allow this command."}`)
}

const visible = command.replace(/\d?>\s*\/dev\/null|\d>&\d/g, "")
if (CHECK_FILES.test(visible) && WRITES.test(visible)) {
  askPerson("This command may change the files that check this work. Approve only if you want to change the checks.")
}
