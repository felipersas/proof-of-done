/**
 * node setup.mjs inspect [project]                    shows what the project has and what is missing
 * node setup.mjs apply [project] --level light        previews; add --write to change files
 * node setup.mjs apply [project] --level standard   choose with --checks types,lint,tests
 * Never replaces what is yours: it adds what is missing and can run again safely.
 * As a plugin, the hooks come with it. Without the plugin, or with --copy-hooks, they are copied to the project.
 */
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

const ASSETS = path.join(path.dirname(fileURLToPath(import.meta.url)), "../assets")
const HOOKS = ["session-start.mjs", "guard-command.mjs", "guard-files.mjs", "check-edit.mjs", "proof-gate.mjs"]
const PLUGIN_HOOKS = path.join(ASSETS, "../../../hooks/hooks.json")
const START = "<!-- proof-of-done:start -->"
const END = "<!-- proof-of-done:end -->"

const args = process.argv.slice(2)
const option = (name) => (args.includes(name) ? args[args.indexOf(name) + 1] : undefined)
const [action] = args
const fromPlugin = existsSync(PLUGIN_HOOKS) && !args.includes("--copy-hooks")
const project = path.resolve(args[1] && !args[1].startsWith("--") ? args[1] : ".")
const at = (...parts) => path.join(project, ...parts)
const has = (...parts) => existsSync(at(...parts))

function fail(message) {
  console.error(message)
  process.exit(1)
}

function readJson(file) {
  if (!has(file)) return null
  try {
    return JSON.parse(readFileSync(at(file), "utf8"))
  } catch {
    return fail(`${file} is not valid JSON. Fix it first; nothing was changed.`)
  }
}

function nodeChecks() {
  const scripts = readJson("package.json")?.scripts ?? {}
  const runner = has("pnpm-lock.yaml") ? "pnpm" : has("yarn.lock") ? "yarn" : has("bun.lock") || has("bun.lockb") ? "bun" : "npm"
  const script = (...names) => names.find((name) => scripts[name] && !/no test specified/.test(scripts[name]))
  const run = (name) => [runner, "run", name]
  const types = script("typecheck", "type-check", "types")
  const lint = script("lint")
  const test = script("test:unit", "test")
  return [
    types ? { name: "types", command: run(types) } : has("tsconfig.json") && { name: "types", command: ["npx", "tsc", "--noEmit"] },
    lint && { name: "lint", command: run(lint) },
    test && { name: "tests", command: run(test) },
  ].filter(Boolean)
}

function otherChecks() {
  const python = ["pyproject.toml", "setup.cfg", "tox.ini"].filter((file) => has(file)).map((file) => readFileSync(at(file), "utf8")).join("\n")
  return [
    /\bmypy\b/.test(python) && { name: "types", command: ["mypy", "."] },
    /\bruff\b/.test(python) && { name: "lint", command: ["ruff", "check", "."] },
    /\bpytest\b/.test(python) && { name: "tests", command: ["pytest", "-q"] },
    has("go.mod") && { name: "types", command: ["go", "vet", "./..."] },
    has("go.mod") && { name: "tests", command: ["go", "test", "./..."] },
    has("Cargo.toml") && { name: "types", command: ["cargo", "check"] },
    has("Cargo.toml") && { name: "tests", command: ["cargo", "test"] },
  ].filter(Boolean)
}

const settings = readJson(".claude/settings.json")
const verify = readJson(".claude/verify.json")
const chosenChecks = option("--checks")?.split(",")
const checks = verify?.onStop ?? [...nodeChecks(), ...otherChecks()].filter(({ name }) => !chosenChecks || chosenChecks.includes(name))
const instructions = option("--instructions") ?? (has("AGENTS.md") && !has("CLAUDE.md") ? "AGENTS.md" : "CLAUDE.md")
const installedHooks = JSON.stringify(settings?.hooks ?? {})

function workflowText() {
  if (!has(".github/workflows")) return ""
  return readdirSync(at(".github/workflows"))
    .filter((file) => /\.ya?ml$/.test(file))
    .map((file) => readFileSync(at(".github/workflows", file), "utf8"))
    .join("\n")
}

const hasFile = (pattern) => readdirSync(project).some((file) => pattern.test(file))

function architectureRules() {
  if (has("architecture.json") || readdirSync(project).some((file) => file.startsWith(".dependency-cruiser") || file === ".importlinter")) return true
  return readdirSync(project)
    .filter((file) => /^(eslint\.config\.|\.eslintrc)/.test(file))
    .some((file) => /no-restricted-imports|boundaries/.test(readFileSync(at(file), "utf8")))
}

function inspect() {
  const found = (name) => checks.find((check) => check.name === name)?.command.join(" ")
  const ci = workflowText()
  const rows = [
    ["Foundations", "Type check", found("types")],
    ["Foundations", "Architecture rules", architectureRules() && "found"],
    ["Checks", "Lint", found("lint")],
    ["Checks", "Tests", found("tests")],
    ["Checks", "Complexity limits", hasFile(/^eslint\.complexity\./) && "found"],
    ["Checks", "Type safety rules", hasFile(/^eslint\.types\./) && "found"],
    ["Checks", "Duplicated code", hasFile(/^\.jscpd\./) && "found"],
    ["Checks", "Secrets in the code", hasFile(/^\.secretlintrc\.|^\.?gitleaks\./) && "found"],
    ["Checks", "Dead code", hasFile(/^\.?knip\./) && "found"],
    ["Checks", "Mutation testing", hasFile(/^\.?stryker\.(conf|config)\./) && "found"],
    ["Checks", "CI on pull requests", /pull_request/.test(ci) && "found"],
    ["Checks", "Blocks 'done' while failing", (installedHooks.includes("proof-gate") || (fromPlugin && verify)) && "found"],
    ["Proof", "Definitions of done", has("docs/done") && "docs/done"],
    ["Guidance", "Instructions for agents", has(instructions) && instructions],
    ["Guidance", "When to use each skill", has(instructions) && readFileSync(at(instructions), "utf8").includes(START) && "found"],
  ]
  console.log("| Layer | What | Status |\n| --- | --- | --- |")
  for (const [layer, what, status] of rows) console.log(`| ${layer} | ${what} | ${status ? `yes: ${status}` : "missing"} |`)
  console.log("\nFound by looking at files. It does not show whether the commands pass, or whether CI is required to merge.")
}

const GUIDE = `${START}
## How work gets done here

| When | Skill |
| --- | --- |
| A feature, or a request that is not clear | \`define-done\`, before writing code |
| Something is broken | \`fix-bug\` |
| Behaviour that someone can see or use changed | \`prove-it\` |
| Money, permissions, personal data or messages | \`interrogate\`, before merging |
| The same correction for the second time | \`correct\` |
| A branch that fell behind its base | \`sync-branch\` |
| Lowering a baseline or old debt | \`pay-debt\` |
| Before saying that something is finished | \`finish-change\` |

- Small changes that are easy to undo go straight to building.
- Evidence from before your last edit does not count. Check again.
- Never weaken a test, a lint rule or the CI to make it pass. Ask first.
- Stop and ask before anything that cannot be undone: real data, money, messages, permissions, production.
- If the same check fails three times, stop and explain. The plan may be wrong.
- If something was not checked, say "not verified" and why.
${END}`

/** Adds each hook only when the project does not have it yet. */
function mergeSettings() {
  const source = JSON.parse(readFileSync(path.join(ASSETS, "settings.json"), "utf8"))
  const merged = structuredClone(settings ?? {})
  merged.permissions ??= {}
  merged.permissions.deny = [...new Set([...(merged.permissions.deny ?? []), ...source.permissions.deny])]
  if (fromPlugin) return merged
  merged.hooks ??= {}
  for (const [event, groups] of Object.entries(source.hooks)) {
    const missing = groups.filter((group) => !HOOKS.some((hook) => JSON.stringify(group).includes(hook) && installedHooks.includes(hook)))
    if (missing.length > 0) merged.hooks[event] = [...(merged.hooks[event] ?? []), ...missing]
  }
  return merged
}

function apply() {
  const level = option("--level")
  if (!["light", "standard"].includes(level)) fail("Choose --level light (instructions only) or --level standard (instructions, hooks and checks).")
  const write = args.includes("--write")
  const plan = []
  const add = (file, reason, action) => plan.push({ file, reason, action })
  const save = (file, text) => {
    mkdirSync(path.dirname(at(file)), { recursive: true })
    writeFileSync(at(file), text)
  }

  const current = has(instructions) ? readFileSync(at(instructions), "utf8") : ""
  const [start, end] = [current.indexOf(START), current.indexOf(END)]
  if (start !== -1 && end > start) {
    const updated = current.slice(0, start) + GUIDE + current.slice(end + END.length)
    if (updated !== current) add(instructions, "update the proof-of-done section, keep the rest", () => save(instructions, updated))
  } else {
    add(instructions, current ? "add when to use each skill, at the end" : "create, with when to use each skill", () =>
      save(instructions, `${current.trimEnd()}${current ? "\n\n" : ""}${GUIDE}\n`),
    )
  }

  if (level === "standard") {
    if (checks.length === 0 && !args.includes("--allow-empty")) {
      fail("No type check, lint or test command was found, so there is nothing to enforce. Create one first, or use --level light.")
    }
    if (!verify) {
      const eslint = has("package.json") && readdirSync(project).some((file) => /^(eslint\.config\.|\.eslintrc)/.test(file))
      const onEdit = eslint
        ? [{ extensions: [".ts", ".tsx", ".js", ".jsx", ".mjs"], command: ["npx", "eslint", "--max-warnings", "0"] }]
        : []
      const config = { maxAttempts: 3, block: [], protect: [], onEdit, onStop: checks.map((check) => ({ ...check, timeoutSeconds: 180 })) }
      add(".claude/verify.json", checks.length > 0 ? `check with: ${checks.map(({ command }) => command.join(" ")).join(" · ")}` : "create", () =>
        save(".claude/verify.json", `${JSON.stringify(config, null, 2)}\n`),
      )
    }
    for (const hook of fromPlugin ? [] : [...HOOKS, "lib.mjs"]) {
      const file = `.claude/hooks/${hook}`
      if (!has(file)) {
        add(file, "add hook", () => {
          mkdirSync(at(".claude/hooks"), { recursive: true })
          copyFileSync(path.join(ASSETS, "hooks", hook), at(file))
        })
      }
    }
    const merged = mergeSettings()
    if (JSON.stringify(merged) !== JSON.stringify(settings)) {
      add(".claude/settings.json", settings ? "add what is missing, keep the rest" : fromPlugin ? "create, so that secrets are not read" : "create, with the hooks turned on", () =>
        save(".claude/settings.json", `${JSON.stringify(merged, null, 2)}\n`),
      )
    }
  }

  const copies = HOOKS.filter((hook) => installedHooks.includes(`.claude/hooks/${hook}`))
  if (fromPlugin && copies.length > 0) {
    console.log("note: this project has its own copy of the hooks, and it runs instead of the plugin version.")
    console.log("      To receive updates, remove those entries from .claude/settings.json and the files from .claude/hooks.\n")
  }
  if (plan.length === 0) return console.log("Nothing to do: the project is already set up.")
  for (const { file, reason, action } of plan) {
    if (write) action()
    console.log(`${write ? "done " : "would"} ${file}: ${reason}`)
  }
  if (!write) console.log("\nNothing was changed. Run again with --write to apply.")
}

if (action === "list") {
  console.log(JSON.stringify(checks))
  process.exit(0)
}
if (!existsSync(project)) fail(`Folder not found: ${project}`)
if (action === "inspect") inspect()
else if (action === "apply") apply()
else fail("Use: setup.mjs inspect [project] | setup.mjs apply [project] --level light|standard [--write]")
