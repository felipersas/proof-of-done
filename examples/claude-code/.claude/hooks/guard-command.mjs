/**
 * PreToolUse (Bash): blocks commands that are hard to undo or that skip the checks.
 * This is fast feedback, not a security boundary: a script can hide a command from it.
 */
import { readFileSync } from "node:fs"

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

/** Quoted text is removed so that a commit message mentioning a command is not blocked. */
function segments(command) {
  return command
    .replace(/'[^']*'|"(?:\\.|[^"\\])*"/g, '""')
    .split(/&&|\|\||[;|\n&]/)
    .map((segment) => segment.trim())
    .filter(Boolean)
}

const input = JSON.parse(readFileSync(0, "utf8"))
const command = input.tool_input?.command ?? ""

for (const segment of segments(command)) {
  const rule = RULES.find(({ test }) => test.test(segment))
  if (rule) {
    process.stderr.write(`Blocked: ${segment}\n${rule.message}\n`)
    process.exit(2)
  }
}
