#!/usr/bin/env node
/**
 * The whole setup in one command. It asks everything first, and changes files only after the summary is approved.
 *   init [project]    set up                  prove [project]    see each limit catch a planted mistake
 *   doctor [project]  see what is not working  remove [project]   undo
 * Everything it does goes through setup.mjs and checks.mjs, the same scripts that the skills use.
 */
import { spawnSync } from "node:child_process"
import { existsSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs"
import path from "node:path"
import { createInterface } from "node:readline"
import { fileURLToPath } from "node:url"

const HERE = path.dirname(fileURLToPath(import.meta.url))
const SETUP = path.join(HERE, "setup.mjs")
const CHECKS = path.join(HERE, "../../add-checks/scripts/checks.mjs")
const REPOSITORY = "felipersas/proof-of-done"
const PLUGIN = "proof-of-done@proof-of-done"
const ALL = ["complexity", "type-safety", "imports", "duplicates", "secrets", "dead-code", "mutation"]

const HELP = `proof-of-done

  init      Set up a project: hooks, instructions and limits (default)
  doctor    Run every check and show what is not working
  prove     Plant a mistake for each limit and expect it to fail
  remove    Undo the setup

Options for init
  --yes                 Accept what is recommended, without questions
  --dry-run             Show what would change, and change nothing
  --level light         Only the instructions, nothing blocks
  --only <checks>       ${ALL.join(", ")}, or none
  --forbid <rule>       "src/ui->src/data: Go through src/services." (repeat for more)
  --critical <files>    Files for mutation testing
  --max-complexity <n>  Default: 15
  --ci                  Create a GitHub Actions workflow
  --plugin <scope>      Install the Claude Code plugin: project, user or none

Options for remove
  --checks              Also remove the limits created by init
`

const args = process.argv.slice(2)
const known = ["init", "doctor", "prove", "remove"]
const action = known.includes(args[0]) ? args.shift() : "init"
const flag = (name) => args.includes(name)
const options = (name) => args.flatMap((arg, index) => (arg === name ? [args[index + 1]] : []))
const VALUES = ["--level", "--only", "--forbid", "--critical", "--max-complexity", "--plugin"]
const SWITCHES = ["--yes", "--dry-run", "--ci", "--checks", "--interactive", "--help"]

function stop(message) {
  console.error(message)
  process.exit(1)
}

const positional = []
for (let index = 0; index < args.length; index += 1) {
  if (VALUES.includes(args[index])) {
    if (args[index + 1] === undefined || args[index + 1].startsWith("--")) stop(`${args[index]} needs a value.`)
    index += 1
  } else if (args[index].startsWith("-")) {
    if (!SWITCHES.includes(args[index])) stop(`Unknown option: ${args[index]}\n\n${HELP}`)
  } else positional.push(args[index])
}
if (flag("--help")) {
  console.log(HELP)
  process.exit(0)
}

const project = path.resolve(positional[0] ?? ".")
if (!existsSync(project)) stop(`Folder not found: ${project}`)
const at = (...parts) => path.join(project, ...parts)
const has = (...parts) => existsSync(at(...parts))
const read = (file) => readFileSync(at(file), "utf8")

const node = (script, ...rest) => spawnSync("node", [script, ...rest], { cwd: project, encoding: "utf8", maxBuffer: 256 * 1024 * 1024 })
const text = ({ error, stdout, stderr }) => `${error?.message ?? ""}${stdout ?? ""}${stderr ?? ""}`.trim()
let step = 0
function title(value) {
  step += 1
  const line = `${step}. ${value}`
  console.log(`\n${line}\n${"-".repeat(line.length)}`)
}

/** Runs a command the way the hook would, and measures it. */
function measure({ command, timeoutSeconds = 180 }) {
  const started = Date.now()
  const [program, ...rest] = command
  const result = spawnSync(program, rest, {
    cwd: project,
    encoding: "utf8",
    timeout: timeoutSeconds * 1000,
    maxBuffer: 256 * 1024 * 1024,
    stdio: ["ignore", "pipe", "pipe"],
    env: { ...process.env, CI: "true" },
  })
  return { ok: result.status === 0, slow: result.error?.code === "ETIMEDOUT", seconds: (Date.now() - started) / 1000, output: text(result) }
}

function report(name, command, { ok, slow, seconds }) {
  console.log(`  ${ok ? "ok  " : slow ? "SLOW" : "FAIL"}  ${name.padEnd(12)} ${command.join(" ")}  (${seconds.toFixed(1)}s)`)
}

const IGNORED = new Set(["node_modules", ".git", ".next", "dist", "build", "out", "coverage", "vendor", "generated", ".stryker-tmp"])

/** Folders and code files up to a limited depth, with "/" on every system. */
function walk(folder = "", depth = 0, found = { folders: [], files: [] }) {
  for (const entry of readdirSync(at(folder), { withFileTypes: true })) {
    const name = folder ? `${folder}/${entry.name}` : entry.name
    if (entry.isDirectory()) {
      if (IGNORED.has(entry.name) || entry.name.startsWith(".")) continue
      if (depth < 3) found.folders.push(name)
      if (depth < 6) walk(name, depth + 1, found)
    } else if (/\.(m|c)?(j|t)sx?$/.test(entry.name) && !/\.(test|spec|stories|d|config)\./.test(entry.name)) found.files.push(name)
  }
  return found
}

/** Guesses from names. They are suggestions to confirm, never applied alone. */
function suggestions() {
  const { folders, files } = walk()
  const last = (names) => folders.filter((folder) => names.includes(path.posix.basename(folder)))
  const beside = (folder, others) => others.find((other) => path.posix.dirname(other) === path.posix.dirname(folder))
  const screens = last(["ui", "components", "pages", "views", "routes"])
  const data = last(["data", "db", "database", "repositories"])
  const services = last(["services", "use-cases", "usecases", "application"])
  const rules = []
  for (const screen of screens) {
    const [target, service] = [beside(screen, data), beside(screen, services)]
    if (target) rules.push(`${screen}->${target}: ${service ? `Go through ${service}.` : "Do not access the data directly from here."}`)
  }
  for (const domain of last(["domain"])) {
    const service = beside(domain, services)
    if (service) rules.push(`${domain}->${service}: The domain does not know the services. Move this out of ${domain}.`)
  }
  const critical = files.filter((file) => /(payment|billing|charge|invoice|checkout|permission|authori[sz]|refund|pricing|price)/i.test(path.posix.basename(file)) && !/(^|\/)(tests?|__tests__|components|pages|ui)\//.test(file))
  return { rules, critical: critical.slice(0, 3) }
}

const interactive = flag("--interactive") || (process.stdin.isTTY && process.stdout.isTTY && !flag("--yes") && !flag("--dry-run"))
let reader

/** Reads line by line, so that it also works when the answers come from a pipe. */
async function ask(question, fallback) {
  if (!interactive) return fallback
  reader ??= createInterface({ input: process.stdin })[Symbol.asyncIterator]()
  process.stdout.write(`${question} ${fallback ? `[${fallback}] ` : ""}`)
  const { value, done } = await reader.next()
  if (done) stop("\nStopped. Nothing was changed.")
  return value.trim() || fallback
}

async function confirm(question, fallback = true) {
  for (;;) {
    const answer = (await ask(`${question} (y/n)`, fallback ? "y" : "n")).toLowerCase()
    if (["y", "yes", "s", "sim"].includes(answer)) return true
    if (["n", "no", "nao", "não"].includes(answer)) return false
    console.log("  Answer y or n.")
  }
}

const list = (value) => value.split(",").map((item) => item.trim()).filter(Boolean)

function available() {
  if (!has("package.json") || !existsSync(CHECKS)) return []
  const result = node(CHECKS, "plan", project)
  if (result.status !== 0) stop(text(result))
  return ALL.filter((name) => result.stdout.split("\n").some((line) => line.startsWith(`| ${name} |`) && line.includes("can be added")))
}

const claude = (...rest) => spawnSync(process.env.CLAUDE_BIN ?? "claude", rest, { cwd: project, encoding: "utf8", timeout: 120_000 })

function pluginState() {
  const result = claude("plugin", "list", "--json")
  if (result.error) return "no claude"
  try {
    const found = JSON.parse(result.stdout).filter(({ id }) => id === PLUGIN)
    const here = found.find(({ scope, projectPath }) => scope === "user" || !projectPath || path.resolve(projectPath) === project)
    return here ? `installed ${here.version}${here.enabled === false ? ", but disabled" : ""}` : "missing"
  } catch {
    return "unknown"
  }
}

const PLUGIN_COMMANDS = `  /plugin marketplace add ${REPOSITORY}\n  /plugin install ${PLUGIN}`

async function init() {
  if (!interactive && !flag("--yes") && !flag("--dry-run")) {
    stop("This terminal cannot ask questions. Use --dry-run to see what would change, or --yes to accept what is recommended.")
  }
  console.log(`proof-of-done · ${project}`)

  title("What the project already has")
  const listed = node(SETUP, "list", project)
  if (listed.status !== 0) stop(text(listed))
  const existing = JSON.parse(listed.stdout)
  if (existing.length === 0) console.log("  No type check, lint or test command was found.")
  if (existing.length > 0) console.log("  Running each one, for up to 3 minutes each.")
  const passing = []
  const slow = []
  for (const check of existing) {
    if (process.stdout.isTTY) process.stdout.write(`  ...   ${check.name}\r`)
    const result = measure(check)
    report(check.name, check.command, result)
    if (result.ok) passing.push(check.name)
    if (result.slow) slow.push(check.name)
  }
  const failing = existing.filter(({ name }) => !passing.includes(name) && !slow.includes(name)).map(({ name }) => name)
  const configured = has(".claude/verify.json")
  if (failing.length > 0 && !configured) {
    console.log(`\n  ${failing.join(" and ")} already ${failing.length > 1 ? "fail" : "fails"} today, so ${failing.length > 1 ? "they stay" : "it stays"} out: the agent would start every session blocked.`)
    console.log("  Fix it, then add it to onStop in .claude/verify.json.")
  }

  if (slow.length > 0 && !configured) {
    console.log(`\n  ${slow.join(" and ")} took more than 3 minutes and was stopped. Leave it to the CI, or add a faster version to onStop.`)
  }

  title("How much to enforce")
  let level = options("--level")[0]
  if (level && !["light", "standard"].includes(level)) stop("--level must be light or standard.")
  if (!level) {
    console.log("  standard  The agent cannot finish while a check fails, and risky commands are blocked.")
    console.log("  light     Only instructions about when to use each skill. Nothing blocks.")
    level = await ask("  Level?", "standard")
    while (!["light", "standard"].includes(level)) level = await ask("  Write standard or light.", "standard")
  }

  let only = []
  let rules = options("--forbid")
  let critical = options("--critical").flatMap(list)
  let limit = options("--max-complexity")[0]
  let ci = flag("--ci")
  if (level === "standard") {
    title("Limits for the code")
    const free = available()
    const wanted = options("--only")[0]
    if (wanted) {
      only = wanted === "none" ? [] : list(wanted)
      const unknown = only.find((name) => !ALL.includes(name))
      if (unknown) stop(`Unknown check: ${unknown}. Choose from: ${ALL.join(", ")}`)
    } else if (!has("package.json")) console.log("  Ready-made limits exist only for JavaScript and TypeScript. Ask the agent for guard-architecture in other languages.")
    else if (!existsSync(CHECKS)) console.log("  The add-checks skill is not installed next to this one, so there are no limits to offer.")
    else if (free.length === 0) console.log("  Nothing to add: the project already has them.")
    else {
      console.log(node(CHECKS, "plan", project).stdout.trim().split("\n").slice(2).map((line) => {
        const [, name, what, , here] = line.split("|").map((cell) => cell.trim())
        return `  ${name.padEnd(12)} ${what}${free.includes(name) ? "" : ` (${here})`}`
      }).join("\n"))
      const recommended = free.filter((name) => ["complexity", "type-safety", "imports", "duplicates", "secrets"].includes(name))
      only = list(await ask("  Which ones? Names separated by commas, or none.", recommended.join(",") || "none")).filter((name) => name !== "none")
      while (only.some((name) => !free.includes(name))) {
        only = list(await ask(`  Choose from ${free.join(", ")}, or none.`, recommended.join(",") || "none")).filter((name) => name !== "none")
      }
    }
    const suggested = only.length > 0 ? suggestions() : { rules: [], critical: [] }
    if (only.includes("complexity") && !limit) {
      limit = await ask("  Highest complexity for one function?", "15")
      while (!/^[1-9]\d*$/.test(limit)) limit = await ask("  Write a whole number.", "15")
    }
    if (only.includes("imports") && rules.length === 0 && suggested.rules.length > 0) {
      if (interactive) {
        for (const rule of suggested.rules) if (await confirm(`  Forbid ${rule.replace("->", " from importing ").replace(": ", "? The message will be: ")}`)) rules.push(rule)
      } else console.log(`  Rules you may want to add:\n${suggested.rules.map((rule) => `    --forbid "${rule}"`).join("\n")}`)
    }
    if (only.includes("mutation") && critical.length === 0) {
      critical = list(await ask("  Files where a silent mistake is expensive?", suggested.critical.join(",")) ?? "")
      if (critical.length === 0) {
        console.log("  Mutation testing needs those files, so it was left out.")
        only = only.filter((name) => name !== "mutation")
      }
    }
    if (only.length > 0 && !ci && interactive) ci = await confirm("  Run them on every pull request, with GitHub Actions?", false)
    if (passing.length === 0 && !configured && only.length === 0) {
      console.log("\n  There is nothing to enforce yet, so the level becomes light.")
      level = "light"
    }
  }

  title("Plugin")
  const state = pluginState()
  let scope = options("--plugin")[0]
  if (scope && !["project", "user", "none"].includes(scope)) stop("--plugin must be project, user or none.")
  if (state === "missing") {
    console.log("  The hooks and skills come with the Claude Code plugin.")
    if (!scope && interactive) {
      scope = await ask("  Install it for the whole team (project), only for you (user), or not now (none)?", "project")
      while (!["project", "user", "none"].includes(scope)) scope = await ask("  Write project, user or none.", "project")
    }
    if (!scope || scope === "none") console.log(`  To install it later, inside Claude Code:\n${PLUGIN_COMMANDS}`)
  } else if (state.startsWith("installed")) console.log(`  ${state}`)
  else console.log(`  Claude Code was not found here. Install the plugin inside it:\n${PLUGIN_COMMANDS}`)
  const installs = state === "missing" && scope && scope !== "none"

  const base = ["apply", project, "--level", level, ...(level === "standard" && !configured ? ["--checks", passing.join(",") || "none", ...(only.length > 0 ? ["--allow-empty"] : [])] : [])]
  const extra = ["add", project, "--only", only.join(","), ...rules.flatMap((rule) => ["--forbid", rule]), ...(critical.length > 0 ? ["--critical", critical.join(",")] : []), ...(limit ? ["--max-complexity", limit] : []), ...(ci ? ["--ci"] : [])]

  title("Summary")
  for (const command of [[SETUP, base], ...(only.length > 0 ? [[CHECKS, extra]] : [])]) {
    const preview = node(command[0], ...command[1])
    if (preview.status !== 0) stop(text(preview))
    console.log(preview.stdout.replace(/\n*Nothing was changed.*\n?/, "").trim().replace(/^/gm, "  "))
  }
  if (installs) console.log(`  would install the plugin (${scope})`)
  if (flag("--dry-run")) return console.log("\nNothing was changed. Run again without --dry-run to apply.")
  if (!(await confirm("\n  Apply?"))) return console.log("Nothing was changed.")

  title("Applying")
  if (installs) {
    const added = claude("plugin", "marketplace", "add", REPOSITORY, "--scope", scope)
    const installed = claude("plugin", "install", PLUGIN, "--scope", scope)
    if (installed.status === 0) console.log(`  done  plugin installed (${scope})`)
    else console.log(`  FAIL  plugin not installed: ${text(installed) || text(added)}\n${PLUGIN_COMMANDS}`)
  }
  for (const [script, rest] of [[SETUP, base], ...(only.length > 0 ? [[CHECKS, extra]] : [])]) {
    const result = node(script, ...rest, "--write")
    console.log(result.stdout.replace(/\n*Now prove that.*\n?/, "").trim().replace(/^/gm, "  "))
    if (result.status !== 0) stop(`${text({ stderr: result.stderr })}\n\nStopped here. What is listed above as done was applied. "git status" shows every file.`)
  }

  if (only.length > 0) {
    title("Proof")
    const proof = node(CHECKS, "prove", project)
    console.log(text(proof).replace(/^/gm, "  "))
    if (proof.status !== 0) process.exitCode = 1
  }

  title("Next")
  if (state !== "no claude" && !state.startsWith("installed") && !installs) console.log("  1. Install the plugin. Without it, nothing blocks.")
  console.log("  Open a new Claude Code session, so that the hooks start.")
  console.log("  Ask for something real. The agent should start by agreeing on what done means.")
  console.log("  Review the changes with git diff, and commit them.")
}

function doctor() {
  console.log(`proof-of-done · ${project}\n`)
  const problems = []
  const line = (ok, message, fix) => {
    console.log(`  ${ok ? "ok  " : "FAIL"}  ${message}`)
    if (!ok) problems.push(fix)
  }
  const instructions = ["CLAUDE.md", "AGENTS.md"].find((file) => has(file) && read(file).includes("<!-- proof-of-done:start -->"))
  line(Boolean(instructions), "instructions about when to use each skill", "Run init: the instructions are missing.")

  const state = pluginState()
  const copied = has(".claude/settings.json") && read(".claude/settings.json").includes(".claude/hooks/proof-gate.mjs")
  if (state === "no claude" || state === "unknown") console.log("  ?     plugin: Claude Code did not answer here, so this was not checked")
  else line(copied || (state.startsWith("installed") && !state.includes("disabled")), `hooks: ${copied ? "copied to the project" : `plugin ${state}`}`, `Install or enable the plugin, inside Claude Code:\n${PLUGIN_COMMANDS}`)

  let verify = null
  if (!has(".claude/verify.json")) line(false, ".claude/verify.json", "Nothing blocks the agent. Run init with the standard level.")
  else {
    try {
      verify = JSON.parse(read(".claude/verify.json"))
    } catch {
      line(false, ".claude/verify.json is not valid JSON", "Fix the JSON in .claude/verify.json.")
    }
  }
  if (verify) {
    const checks = verify.onStop ?? []
    line(checks.length > 0, `${checks.length} checks run before the agent finishes`, "Add at least one command to onStop in .claude/verify.json.")
    let total = 0
    for (const check of checks) {
      const result = measure(check)
      total += result.seconds
      report(check.name, check.command, result)
      if (result.slow) problems.push(`${check.name} takes too long, so the agent cannot finish. Move it to the CI.`)
      else if (!result.ok) problems.push(`${check.name} fails now, so the agent cannot finish:\n${result.output.slice(-600).replace(/^/gm, "    ")}`)
    }
    if (total > 180) problems.push(`The checks take ${Math.round(total)}s. Move the slowest from onStop to the CI.`)
    for (const file of (verify.protect ?? []).filter((name) => !has(name))) problems.push(`${file} is protected in verify.json, but does not exist.`)
  }
  if (problems.length === 0) return console.log("\nNothing to fix. To see each limit catch a planted mistake, run prove.")
  console.log(`\nTo fix:\n${problems.map((problem, index) => `  ${index + 1}. ${problem}`).join("\n")}`)
  process.exitCode = 1
}

async function remove() {
  const removals = []
  for (const file of ["CLAUDE.md", "AGENTS.md"].filter((name) => has(name))) {
    const current = read(file)
    const without = current.replace(/\n*<!-- proof-of-done:start -->[\s\S]*?<!-- proof-of-done:end -->\n*/, "\n\n").trim()
    if (without !== current.trim()) removals.push([without ? `${file}: only the proof-of-done section` : file, () => (without ? writeFileSync(at(file), `${without}\n`) : rmSync(at(file)))])
  }
  if (has(".claude/verify.json")) removals.push([".claude/verify.json, which turns the hooks off", () => rmSync(at(".claude/verify.json"))])
  const packages = []
  if (flag("--checks") && has("package.json")) {
    const pkg = JSON.parse(read("package.json"))
    const limits = {
      "check:complexity": ["eslint.complexity.mjs", "eslint.complexity.baseline.json"],
      "check:type-safety": ["eslint.types.mjs", "eslint.types.baseline.json"],
      "check:imports": [".dependency-cruiser.cjs", ".dependency-cruiser-known-violations.json"],
      "check:duplicates": [".jscpd.json", ".jscpd-baseline.json"],
      "check:secrets": [".secretlintrc.json"],
      "check:dead-code": ["knip.json"],
      "check:mutation": ["stryker.config.json"],
    }
    const tools = { "check:imports": "dependency-cruiser", "check:duplicates": "jscpd", "check:secrets": "secretlint, @secretlint/secretlint-rule-preset-recommend", "check:dead-code": "knip", "check:mutation": "@stryker-mutator/core" }
    const scripts = Object.keys(limits).filter((name) => pkg.scripts?.[name])
    packages.push(...scripts.map((name) => tools[name]).filter(Boolean))
    for (const file of scripts.flatMap((name) => limits[name]).filter((name) => has(name))) removals.push([file, () => rmSync(at(file))])
    if (scripts.length > 0) {
      removals.push([`package.json: the scripts ${scripts.join(", ")}`, () => {
        for (const name of scripts) delete pkg.scripts[name]
        const indent = /^([ \t]+)"/m.exec(read("package.json"))?.[1] ?? "  "
        writeFileSync(at("package.json"), `${JSON.stringify(pkg, null, indent)}\n`)
      }])
    }
  }
  if (removals.length === 0) return console.log("Nothing to remove.")
  console.log(`It will remove, from ${project}:\n${removals.map(([what]) => `  ${what}`).join("\n")}`)
  if (flag("--dry-run")) return console.log("\nNothing was changed.")
  if (!interactive && !flag("--yes")) stop("\nNothing was changed. Run again with --yes to confirm.")
  if (!(await confirm("\nRemove?", interactive ? false : true))) return console.log("Nothing was changed.")
  for (const [, action] of removals) action()
  console.log("Removed.")
  if (has(".github/workflows/checks.yml") && flag("--checks")) console.log("Still there: .github/workflows/checks.yml. Remove it if it only runs these checks.")
  if (packages.length > 0) console.log(`Still installed: ${packages.join(", ")}. Uninstall them if nothing else uses them.`)
  console.log(`The rules in .claude/settings.json that keep the agent away from .env files were kept.\nTo remove the plugin: claude plugin uninstall ${PLUGIN}`)
}

if (action === "doctor") doctor()
else if (action === "prove") {
  const proof = node(CHECKS, "prove", project)
  console.log(text(proof))
  process.exitCode = proof.status ?? 1
}
else if (action === "remove") await remove()
else await init()
process.exit()
