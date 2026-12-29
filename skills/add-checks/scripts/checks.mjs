/**
 * node checks.mjs plan [project]                       shows which checks fit and which already exist
 * node checks.mjs add [project] --only complexity,imports [--write]
 * node checks.mjs prove [project]                      plants a mistake for each check and expects a failure
 *
 * Options for add: --source src,lib · --max-complexity 15 · --critical src/a.ts,src/b.ts · --ci
 *                  --forbid "src/ui->src/data: Go through src/services." (repeat for more)
 * Each check is an existing tool, with its own official configuration. What the project already has is kept.
 */
import { spawnSync } from "node:child_process"
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs"
import { createRequire } from "node:module"
import path from "node:path"

const args = process.argv.slice(2)
const options = (name) => args.flatMap((arg, index) => (arg === name ? [args[index + 1]] : []))
const list = (name) => options(name).flatMap((value) => value.split(",")).map((value) => value.trim().replace(/\/$/, "")).filter(Boolean)
const [action] = args
const project = path.resolve(args[1] && !args[1].startsWith("--") ? args[1] : ".")
const at = (...parts) => path.join(project, ...parts)
const has = (...parts) => existsSync(at(...parts))
const read = (file) => readFileSync(at(file), "utf8")
const write = (file, text) => {
  mkdirSync(path.dirname(at(file)), { recursive: true })
  writeFileSync(at(file), text)
}

class Stop extends Error {}
const fail = (message) => {
  throw new Stop(message)
}

function json(file) {
  try {
    return JSON.parse(read(file))
  } catch {
    return fail(`${file} is not valid JSON. Fix it first.`)
  }
}

if (!has("package.json")) {
  console.error("No package.json here. For now these checks cover JavaScript and TypeScript projects.")
  process.exit(1)
}

const pkg = json("package.json")
const packages = { ...pkg.dependencies, ...pkg.devDependencies }
const manager = has("pnpm-lock.yaml") ? "pnpm" : has("yarn.lock") ? "yarn" : has("bun.lock") || has("bun.lockb") ? "bun" : "npm"
const typescript = has("tsconfig.json")
const topLevel = readdirSync(project)
const configs = (pattern) => topLevel.filter((file) => pattern.test(file))

const COMPLEXITY = "eslint.complexity.mjs"
const COMPLEXITY_BASELINE = "eslint.complexity.baseline.json"
const TYPES = "eslint.types.mjs"
const TYPES_BASELINE = "eslint.types.baseline.json"
const IMPORTS = ".dependency-cruiser.cjs"
const IMPORTS_BASELINE = ".dependency-cruiser-known-violations.json"
const DUPLICATES = ".jscpd.json"
const DUPLICATES_BASELINE = ".jscpd-baseline.json"
const SECRETS = ".secretlintrc.json"
const MUTATION = "stryker.config.json"

const run = (program, ...rest) => spawnSync(program, rest, { cwd: project, encoding: "utf8", maxBuffer: 256 * 1024 * 1024 })
const tool = (name, ...rest) => run(path.join(project, "node_modules/.bin", name), ...rest)
const output = (result) => `${result.error?.message ?? ""}${result.stdout ?? ""}${result.stderr ?? ""}`
const script = (name, ...extra) => run(manager, "run", name, ...(extra.length > 0 && manager === "npm" ? ["--", ...extra] : extra))

function sources() {
  const chosen = list("--source")
  for (const folder of chosen) if (!has(folder)) fail(`Folder not found: ${folder}`)
  if (chosen.length > 0) return chosen
  const usual = ["src", "app", "lib", "components", "pages", "server", "packages"].filter((folder) => has(folder))
  return usual.length > 0 ? usual : fail("Which folders hold the code? Pass --source src,lib")
}

const escape = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")

function forbidden() {
  return options("--forbid").map((rule) => {
    const match = /^(.+?)->([^:]+)(?::\s*(.+))?$/.exec(rule)
    if (!match) return fail(`Write the rule as "src/ui->src/data: what to use instead". Received: ${rule}`)
    const [from, to] = [match[1], match[2]].map((folder) => folder.trim().replace(/\/$/, ""))
    for (const folder of [from, to]) if (!has(folder)) fail(`Folder not found: ${folder}`)
    return {
      name: `${from} cannot import ${to}`,
      comment: match[3] ?? `${from} must not depend on ${to}.`,
      severity: "error",
      from: { path: `^${escape(from)}/` },
      to: { path: `^${escape(to)}/` },
    }
  })
}

function complexityConfig() {
  const limit = Number(options("--max-complexity")[0] ?? 15)
  if (!Number.isInteger(limit) || limit < 1) fail("--max-complexity must be a whole number, such as 15.")
  return `${typescript ? 'import parser from "@typescript-eslint/parser"\n\n' : ""}/** Limits for each function. Comments cannot turn them off. Old violations are in ${COMPLEXITY_BASELINE}. */
const config = [
  { ignores: ["**/{node_modules,dist,build,out,coverage,generated,vendor,.next,.stryker-tmp}/**", "**/*.min.js"] },
  {
    files: ["**/*.{js,jsx,mjs,cjs${typescript ? ",ts,tsx,mts,cts" : ""}}"],
    languageOptions: { ${typescript ? "parser, " : ""}parserOptions: { ecmaFeatures: { jsx: true } } },
    linterOptions: { noInlineConfig: true, reportUnusedDisableDirectives: "off" },
    rules: {
      complexity: ["error", ${limit}],
      "max-depth": ["error", 4],
    },
  },
]

export default config
`
}

/** Rules that need type information fail on files outside tsconfig.json, so they are optional. */
function typesConfig(withTypes, outside = []) {
  return `import tseslint from "typescript-eslint"

/** Ways around the type checker. Comments cannot turn these off. Old violations are in ${TYPES_BASELINE}. */
const config = [
  { ignores: ["**/{node_modules,dist,build,out,coverage,generated,vendor,.next,.stryker-tmp}/**", "**/{tests,test,__tests__,__mocks__,e2e}/**", "**/*.{test,spec,stories}.*", "**/*.d.ts"] },
${outside.length > 0 ? `  // Outside tsconfig.json, so there is no type information for them.\n  { ignores: ${JSON.stringify(outside)} },\n` : ""}  {
    files: ["**/*.{ts,tsx,mts,cts}"],
    languageOptions: { parser: tseslint.parser, parserOptions: { ecmaFeatures: { jsx: true }${withTypes ? ", projectService: true" : ""} } },
    linterOptions: { noInlineConfig: true, reportUnusedDisableDirectives: "off" },
    plugins: { "@typescript-eslint": tseslint.plugin },
    rules: {
      "@typescript-eslint/no-explicit-any": "error",
      "@typescript-eslint/no-non-null-assertion": "error",
      "@typescript-eslint/ban-ts-comment": ["error", { "ts-expect-error": "allow-with-description" }],
${withTypes ? '      "@typescript-eslint/no-floating-promises": "error",\n      "@typescript-eslint/switch-exhaustiveness-check": "error",\n' : ""}    },
  },
]

export default config
`
}

function outsideTsconfig() {
  const result = tool("eslint", "--config", TYPES, "--format", "json", "--no-error-on-unmatched-pattern", ...sources())
  try {
    return JSON.parse(result.stdout)
      .filter(({ messages }) => messages.some(({ fatal, message }) => fatal && /project service/.test(message)))
      .map(({ filePath }) => path.relative(project, filePath).split(path.sep).join("/"))
  } catch {
    return []
  }
}

const countViolations = (file) => Object.values(json(file)).flatMap((rules) => Object.values(rules)).reduce((sum, { count }) => sum + count, 0)

function importsConfig() {
  const rules = [
    {
      name: "no circular imports",
      comment: "These files import each other. Move what they share to a third file.",
      severity: "error",
      from: {},
      to: { circular: true, viaOnly: { dependencyTypesNot: ["type-only"] } },
    },
    {
      name: "production cannot import tests",
      comment: "Test helpers must not reach production. Move the shared part out of the test.",
      severity: "error",
      from: { pathNot: "(^|/)(tests?|__tests__|__mocks__|e2e)/|\\.(test|spec|stories)\\.|\\.(config|setup)\\." },
      to: { path: "(^|/)(tests?|__tests__)/|\\.(test|spec)\\.", pathNot: "node_modules" },
    },
    ...forbidden(),
  ]
  const settings = {
    doNotFollow: { path: "node_modules" },
    exclude: { path: "(^|/)(dist|build|coverage|\\.next|\\.stryker-tmp)/" },
    ...(typescript && { tsPreCompilationDeps: true, tsConfig: { fileName: "tsconfig.json" } }),
  }
  return `/** Who can import whom. Reference: https://github.com/sverweij/dependency-cruiser */
module.exports = ${JSON.stringify({ forbidden: rules, options: settings }, null, 2)}
`
}

function mutationConfig() {
  const critical = list("--critical")
  if (critical.length === 0) fail("Mutation testing is slow, so it needs the files where a silent mistake is expensive: --critical src/payments.ts")
  for (const file of critical) if (!has(file)) fail(`File not found: ${file}`)
  if (!pkg.scripts?.test) fail("Mutation testing needs a test command in package.json.")
  return `${JSON.stringify(
    {
      mutate: critical,
      ...(packages.vitest ? { testRunner: "vitest" } : packages.jest ? { testRunner: "jest" } : { testRunner: "command", commandRunner: { command: `${manager} test` } }),
      packageManager: manager === "bun" ? undefined : manager,
      reporters: ["clear-text", "progress"],
      incremental: true,
      incrementalFile: ".stryker-tmp/incremental.json",
      thresholds: { high: 80, low: 60, break: 1 },
    },
    null,
    2,
  )}\n`
}

/** Checks that already fail for a reason that should not be recorded and forgotten. */
const notReady = new Set()

const CHECKS = {
  complexity: {
    what: "Functions that are too complex",
    when: "each edit, and before finishing",
    exists: () => (has(COMPLEXITY) ? COMPLEXITY : configs(/^(eslint\.config\.|\.eslintrc)/).find((file) => /["']?complexity["']?\s*:/.test(read(file)))),
    install: () => [...(packages.eslint ? [] : ["eslint"]), ...(typescript && !packages["@typescript-eslint/parser"] ? ["@typescript-eslint/parser"] : [])],
    files: () => ({ [COMPLEXITY]: complexityConfig(), [COMPLEXITY_BASELINE]: "{}\n" }),
    script: () => `eslint --quiet --config ${COMPLEXITY} --suppressions-location ${COMPLEXITY_BASELINE} ${sources().join(" ")}`,
    baseline() {
      const result = script("check:complexity", "--suppress-all")
      if (result.status !== 0) fail(`ESLint could not read the code:\n${output(result).slice(-3000)}`)
      return `${countViolations(COMPLEXITY_BASELINE)} existing violations recorded`
    },
    block: { contains: "--suppress-", message: "New violations are not added to the baseline. Fix the code instead." },
    protect: [COMPLEXITY, COMPLEXITY_BASELINE],
    onEdit: {
      extensions: [".js", ".jsx", ".mjs", ".cjs", ".ts", ".tsx"],
      command: ["npx", "eslint", "--config", COMPLEXITY, "--suppressions-location", COMPLEXITY_BASELINE, "--pass-on-unpruned-suppressions", "--no-warn-ignored", "--quiet"],
    },
    onStop: true,
  },
  "type-safety": {
    what: "any, @ts-ignore, forgotten await and other ways around the types",
    when: "before finishing",
    unavailable: () => !typescript && "TypeScript only",
    exists: () => (has(TYPES) ? TYPES : undefined),
    install: () => [...(packages.eslint ? [] : ["eslint"]), ...(packages["typescript-eslint"] ? [] : ["typescript-eslint"]), ...(packages.typescript ? [] : ["typescript"])],
    files: () => ({ [TYPES]: typesConfig(true), [TYPES_BASELINE]: "{}\n" }),
    script: () => `eslint --quiet --config ${TYPES} --suppressions-location ${TYPES_BASELINE} --no-error-on-unmatched-pattern ${sources().join(" ")}`,
    baseline() {
      const outside = outsideTsconfig()
      if (outside.length > 0 && outside.length <= 20) write(TYPES, typesConfig(true, outside.map((file) => file.replace(/[()[\]{}*?!]/g, "\\$&"))))
      let result = script("check:type-safety", "--suppress-all")
      const complete = result.status === 0
      if (!complete) {
        write(TYPES, typesConfig(false))
        write(TYPES_BASELINE, "{}\n")
        result = script("check:type-safety", "--suppress-all")
      }
      if (result.status !== 0) fail(`ESLint could not read the code:\n${output(result).slice(-3000)}`)
      const strict = tool("tsc", "--noEmit", "--strict")
      const errors = (output(strict).match(/error TS\d+/g) ?? []).length
      if (strict.status === 0) setScript("check:type-safety", `tsc --noEmit --strict && ${json("package.json").scripts["check:type-safety"]}`)
      const notes = [
        `${countViolations(TYPES_BASELINE)} existing violations recorded`,
        strict.status === 0 ? "strict mode is now required" : `strict mode NOT required: it has ${errors} errors today`,
        ...(complete ? [] : [`forgotten await is NOT checked: ${outside.length} files are outside tsconfig.json`]),
        ...(complete && outside.length > 0 ? [`NOT checked, because they are outside tsconfig.json: ${outside.join(", ")}`] : []),
      ]
      return notes.join(". ")
    },
    block: { contains: "--suppress-", message: "New violations are not added to the baseline. Fix the code instead." },
    protect: [TYPES, TYPES_BASELINE],
    onStop: true,
  },
  imports: {
    what: "Forbidden and circular imports",
    when: "before finishing",
    exists: () => configs(/^\.dependency-cruiser\.|^architecture\.json$|^\.importlinter$/)[0],
    install: () => (packages["dependency-cruiser"] ? [] : ["dependency-cruiser"]),
    files: () => ({ [IMPORTS]: importsConfig(), [IMPORTS_BASELINE]: "[]\n" }),
    script: () => `depcruise --config ${IMPORTS} --ignore-known ${IMPORTS_BASELINE} --output-type err-long ${sources().join(" ")}`,
    baseline() {
      const result = tool("depcruise", "--config", IMPORTS, "--output-type", "baseline", ...sources())
      let known
      try {
        known = JSON.parse(result.stdout)
      } catch {
        fail(`dependency-cruiser could not read the code:\n${output(result).slice(-3000)}`)
      }
      write(IMPORTS_BASELINE, `${JSON.stringify(known, null, 2)}\n`)
      return `${known.length} existing violations recorded`
    },
    block: { contains: "depcruise-baseline", message: "New violations are not added to the baseline. Fix the import instead." },
    protect: [IMPORTS, IMPORTS_BASELINE],
    onStop: true,
  },
  duplicates: {
    what: "Blocks of code copied to another place",
    when: "before finishing",
    exists: () => (pkg.jscpd ? "package.json" : configs(/^\.jscpd\.json$|^\.?jscpd\./)[0]),
    install: () => (packages.jscpd ? [] : ["jscpd"]),
    files: () => ({
      [DUPLICATES]: `${JSON.stringify({ minTokens: 100, minLines: 8, reporters: ["console"], ignore: ["**/{node_modules,dist,build,out,coverage,generated,vendor,.next,.stryker-tmp}/**", "**/{tests,test,__tests__,__mocks__,e2e}/**", "**/*.{test,spec,stories}.*", "**/*.d.ts"] }, null, 2)}\n`,
    }),
    script: () => `jscpd ${sources().join(" ")} --config ${DUPLICATES} --baseline ${DUPLICATES_BASELINE} --new-only --fail-on-new-clones=0`,
    baseline() {
      const result = tool("jscpd", ...sources(), "--config", DUPLICATES, "--baseline", DUPLICATES_BASELINE, "--update-baseline")
      if (result.status !== 0 || !has(DUPLICATES_BASELINE)) fail(`jscpd could not read the code:\n${output(result).slice(-3000)}`)
      return `${/Found (\d+) clones/.exec(output(result))?.[1] ?? 0} existing copies recorded`
    },
    block: { contains: "--update-baseline", message: "New copies are not added to the baseline. Reuse the existing code instead." },
    protect: [DUPLICATES, DUPLICATES_BASELINE],
    onStop: true,
  },
  secrets: {
    what: "Passwords, tokens and keys written in the code",
    when: "before finishing",
    exists: () => configs(/^\.secretlintrc\.|^\.?gitleaks\.toml$/)[0],
    install: () => ["secretlint", "@secretlint/secretlint-rule-preset-recommend"].filter((name) => !packages[name]),
    files: () => ({ [SECRETS]: `${JSON.stringify({ rules: [{ id: "@secretlint/secretlint-rule-preset-recommend" }] }, null, 2)}\n` }),
    script: () => 'secretlint "**/*"',
    baseline() {
      const result = script("check:secrets")
      if (result.status === 0) return "nothing found. Files in .gitignore are not read"
      const report = tool("secretlint", "**/*", "--format", "json")
      let found
      try {
        found = JSON.parse(report.stdout).filter(({ messages }) => messages.length > 0)
      } catch {
        fail(`Secretlint could not read the project:\n${output(report).slice(-3000)}`)
      }
      notReady.add("secrets")
      const where = found.map(({ filePath, messages }) => `\n        ${path.relative(project, filePath)}:${messages[0].loc.start.line}`).join("")
      return `FOUND possible secrets, so it does not block the agent yet:${where}\n      If it is real, replace the key where it was created: deleting it here is not enough, because Git keeps the history.\n      If it is an example, add the file to .secretlintignore. Then add check:secrets to onStop in .claude/verify.json.`
    },
    protect: [SECRETS, ".secretlintignore"],
    onStop: true,
  },
  "dead-code": {
    what: "Files, exports and packages nobody uses",
    when: "CI",
    exists: () => (pkg.knip ? "package.json" : configs(/^\.?knip\.|^knip\.config\./)[0]),
    install: () => (packages.knip ? [] : ["knip"]),
    files: () => ({ "knip.json": `${JSON.stringify({ $schema: "https://unpkg.com/knip@6/schema.json", ignoreExportsUsedInFile: true }, null, 2)}\n` }),
    script: () => "knip --max-issues 0",
    baseline() {
      const total = deadCode()
      setScript("check:dead-code", `knip --max-issues ${total}`)
      return `${total} existing problems accepted. The number can only go down`
    },
    protect: ["knip.json"],
  },
  mutation: {
    what: "Tests that stay green when the code is wrong",
    when: "CI, only on critical files",
    unavailable: () => !pkg.scripts?.test && "needs tests first",
    exists: () => configs(/^\.?stryker\.(conf|config)\./)[0],
    install: () => [
      ...(packages["@stryker-mutator/core"] ? [] : ["@stryker-mutator/core"]),
      ...["vitest", "jest"].filter((name) => packages[name]).slice(0, 1).map((name) => `@stryker-mutator/${name}-runner`).filter((name) => !packages[name]),
    ],
    files: () => ({ [MUTATION]: mutationConfig() }),
    script: () => "stryker run",
    baseline() {
      const result = script("check:mutation")
      const score = Number(/All files\s*\|\s*([\d.]+)/.exec(result.stdout ?? "")?.[1])
      if (!Number.isFinite(score)) fail(`The first mutation run did not finish:\n${output(result).slice(-3000)}`)
      const config = json(MUTATION)
      config.thresholds.break = Math.min(80, Math.max(1, Math.floor(score)))
      write(MUTATION, `${JSON.stringify(config, null, 2)}\n`)
      return `current score ${score}%. It fails below ${config.thresholds.break}%`
    },
    protect: [MUTATION],
  },
}

function deadCode() {
  const result = tool("knip", "--reporter", "json", "--no-exit-code")
  let report
  try {
    report = JSON.parse(result.stdout)
  } catch {
    fail(`Knip could not read the project:\n${output(result).slice(-3000)}`)
  }
  const count = (value) => (Array.isArray(value) ? value.length : value && typeof value === "object" ? Object.values(value).reduce((sum, item) => sum + count(item), 0) : 0)
  return report.issues.reduce((sum, { file, owners, ...kinds }) => sum + count(kinds), 0)
}

function ignore(folder) {
  const current = has(".gitignore") ? read(".gitignore") : ""
  if (current.split("\n").some((line) => line.trim().replace(/^\/|\/$/g, "") === folder)) return
  write(".gitignore", `${current}${current && !current.endsWith("\n") ? "\n" : ""}${folder}/\n`)
}

function setScript(name, command) {
  const current = json("package.json")
  current.scripts = { ...current.scripts, [name]: command }
  const indent = /^(\s+)"/m.exec(read("package.json"))?.[1].replace(/\n/g, "") ?? "  "
  write("package.json", `${JSON.stringify(current, null, indent)}\n`)
}

function plan() {
  console.log("| Check | Finds | Runs | In this project |\n| --- | --- | --- | --- |")
  for (const [name, check] of Object.entries(CHECKS)) {
    const found = check.exists()
    const missing = check.unavailable?.() || "can be added"
    console.log(`| ${name} | ${check.what} | ${check.when} | ${found ? `yes: ${found}` : missing} |`)
  }
}

function connect(names) {
  if (!has(".claude/verify.json")) {
    return console.log("note  .claude/verify.json does not exist, so nothing blocks the agent yet. Run setup-project with the standard level.")
  }
  const verify = json(".claude/verify.json")
  const addOnce = (key, item) => {
    verify[key] ??= []
    if (!verify[key].some((current) => JSON.stringify(current) === JSON.stringify(item))) verify[key].push(item)
  }
  for (const name of names) {
    const { onEdit, onStop, block, protect } = CHECKS[name]
    if (onEdit) addOnce("onEdit", onEdit)
    if (onStop && !notReady.has(name)) addOnce("onStop", { name, command: [manager, "run", `check:${name}`], timeoutSeconds: 180 })
    if (block) addOnce("block", block)
    for (const file of protect) addOnce("protect", file)
  }
  write(".claude/verify.json", `${JSON.stringify(verify, null, 2)}\n`)
  if (names.every((name) => notReady.has(name))) return
  console.log("done  .claude/verify.json: the agent cannot finish while these fail, nor change the limits without approval")
}

const CI = ".github/workflows/checks.yml"

function ci(names) {
  const steps = names.map((name) => `      - run: npm run check:${name}`).join("\n")
  if (manager !== "npm" || has(CI)) return console.log(`note  add these to your CI:\n${names.map((name) => `      ${manager} run check:${name}`).join("\n")}`)
  write(
    CI,
    `name: Checks

on: pull_request

permissions:
  contents: read

jobs:
  checks:
    runs-on: ubuntu-latest
    timeout-minutes: 30
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: npm
      - run: npm ci
${steps}
`,
  )
  console.log(`done  ${CI}: runs them on every pull request`)
}

function add() {
  const names = list("--only")
  if (names.length === 0) fail(`Choose with --only: ${Object.keys(CHECKS).join(", ")}`)
  for (const name of names) if (!CHECKS[name]) fail(`Unknown check: ${name}. Choose from: ${Object.keys(CHECKS).join(", ")}`)
  const chosen = names.filter((name) => {
    const found = CHECKS[name].exists()
    if (found) console.log(`skip  ${name}: the project already has it (${found})`)
    const unavailable = !found && name !== "mutation" && CHECKS[name].unavailable?.()
    if (unavailable) console.log(`skip  ${name}: ${unavailable}`)
    return !found && !unavailable
  })
  if (chosen.length === 0) return console.log("Nothing to do.")

  const files = Object.assign({}, ...chosen.map((name) => CHECKS[name].files()))
  const scripts = chosen.map((name) => [`check:${name}`, CHECKS[name].script()])
  const install = [...new Set(chosen.flatMap((name) => CHECKS[name].install()))]
  for (const [name] of scripts) if (pkg.scripts?.[name]) fail(`package.json already has a script called ${name}.`)

  if (!args.includes("--write")) {
    if (install.length > 0) console.log(`would install ${install.join(", ")}, for development only`)
    for (const file of Object.keys(files)) console.log(`would create  ${file}`)
    for (const [name, command] of scripts) console.log(`would add     ${manager} run ${name}: ${command}`)
    if (has(".claude/verify.json")) console.log("would change  .claude/verify.json: when each check runs")
    if (args.includes("--ci")) console.log(`would create  ${CI}`)
    return console.log("\nNothing was changed. Run again with --write to apply.")
  }

  if (install.length > 0) {
    const command = { npm: ["install", "--save-dev"], pnpm: ["add", "--save-dev"], yarn: ["add", "--dev"], bun: ["add", "--dev"] }[manager]
    const result = run(manager, ...command, ...install)
    if (result.status !== 0) fail(`Could not install ${install.join(", ")}:\n${output(result).slice(-3000)}`)
    console.log(`done  installed ${install.join(", ")}`)
  }
  for (const [file, text] of Object.entries(files)) write(file, text)
  for (const [name, command] of scripts) setScript(name, command)
  for (const folder of ["node_modules", ...(chosen.includes("mutation") ? [".stryker-tmp"] : [])]) ignore(folder)
  for (const name of chosen) console.log(`done  ${name}: ${CHECKS[name].baseline()}`)
  connect(chosen)
  if (args.includes("--ci")) ci(chosen)
  console.log("\nNow prove that they work: checks.mjs prove")
}

const PLANT = "proof-of-done-plant"

/** For each check, the files of a real mistake and the command that must reject them. */
function mistakes() {
  const extension = typescript ? "ts" : "mjs"
  const scripts = json("package.json").scripts ?? {}
  const folderOf = (name) => (scripts[name] ?? "").split(" ").reverse().find((word) => !word.startsWith("-") && has(word) && statSync(at(word)).isDirectory()) ?? "."
  const planted = []
  if (has(COMPLEXITY) && scripts["check:complexity"]) {
    const branches = Array.from({ length: 60 }, (_, index) => `  if (value === ${index}) return ${index}`).join("\n")
    const file = `${folderOf("check:complexity")}/${PLANT}.${extension}`
    planted.push(["complexity", "a function with 60 branches", { [file]: `export function plant(value${typescript ? ": number" : ""}) {\n${branches}\n  return -1\n}\n` }, "check:complexity"])
  }
  if (has(TYPES) && scripts["check:type-safety"]) {
    const file = `${folderOf("check:type-safety")}/${PLANT}.ts`
    planted.push(["type-safety", "a value typed as any", { [file]: "export const plant = (value: any) => value\n" }, "check:type-safety"])
  }
  if (has(IMPORTS) && scripts["check:imports"]) {
    const folder = folderOf("check:imports")
    const other = `${PLANT}-b`
    const suffix = typescript ? "" : ".mjs"
    planted.push([
      "imports",
      "two files that import each other",
      {
        [`${folder}/${PLANT}.${extension}`]: `import { b } from "./${other}${suffix}"\nexport const a = () => b\n`,
        [`${folder}/${other}.${extension}`]: `import { a } from "./${PLANT}${suffix}"\nexport const b = () => a\n`,
      },
      "check:imports",
    ])
    const rules = createRequire(at("package.json"))(at(IMPORTS)).forbidden ?? []
    for (const { name, from, to } of rules) {
      const folders = [from?.path, to?.path].map((pattern) => /^\^(.+)\/$/.exec(typeof pattern === "string" ? pattern : "")?.[1].replace(/\\(.)/g, "$1"))
      if (!folders.every((candidate) => candidate && has(candidate))) continue
      const target = path.posix.relative(folders[0], `${folders[1]}/${other}${suffix}`)
      planted.push([
        "imports",
        name,
        {
          [`${folders[0]}/${PLANT}.${extension}`]: `import { b } from "${target.startsWith(".") ? target : `./${target}`}"\nexport const a = b\n`,
          [`${folders[1]}/${other}.${extension}`]: "export const b = 1\n",
        },
        "check:imports",
      ])
    }
  }
  if (has(DUPLICATES) && scripts["check:duplicates"]) {
    const folder = folderOf("check:duplicates")
    const steps = Array.from({ length: 20 }, (_, index) => `  total += value * ${index + 2} - ${index * 3}`).join("\n")
    const copy = (name) => `export function ${name}(value${typescript ? ": number" : ""}) {\n  let total = 0\n${steps}\n  return total\n}\n`
    planted.push(["duplicates", "the same block in two files", { [`${folder}/${PLANT}.${extension}`]: copy("one"), [`${folder}/${PLANT}-b.${extension}`]: copy("two") }, "check:duplicates"])
  }
  if (has(SECRETS) && scripts["check:secrets"]) {
    const token = ["ghp", "wWPw5k4aXcaT4fNP0UcnZwJUVFk6LO0pINUx"].join("_")
    planted.push(["secrets", "a token in the code", { [`${PLANT}.${extension}`]: `export const token = "${token}"\n` }, "check:secrets"])
  }
  if (scripts["check:dead-code"]) {
    const folder = ["src", "app", "lib"].find((candidate) => has(candidate)) ?? "."
    planted.push(["dead-code", "a file nobody imports", { [`${folder}/${PLANT}.${extension}`]: "export const unused = 1\n" }, "check:dead-code"])
  }
  if (has(MUTATION) && scripts["check:mutation"]) {
    const file = `${path.posix.dirname([json(MUTATION).mutate].flat()[0])}/${PLANT}.${extension}`
    const text = `export function plant(value${typescript ? ": number" : ""}) {\n  return value > 10 ? value + 1 : value - 1\n}\n`
    planted.push(["mutation", "code that no test covers", { [file]: text }, "check:mutation", ["--mutate", file, "--incrementalFile", `.stryker-tmp/${PLANT}.json`]])
  }
  return planted
}

function prove() {
  const planted = mistakes()
  if (planted.length === 0) fail("No check from this toolkit was found here. Run add first.")
  let broken = 0
  const failing = new Set()
  console.log("| Check | Planted mistake | Before | With the mistake |\n| --- | --- | --- | --- |")
  const before = new Map()
  for (const [name, mistake, files, command, extra = []] of planted) {
    const names = Object.keys(files)
    const taken = names.find((file) => has(file))
    if (taken) fail(`${taken} already exists. Remove it and run again.`)
    if (!before.has(command)) before.set(command, name === "mutation" ? null : script(command))
    const clean = before.get(command)
    const remove = () => names.forEach((file) => rmSync(at(file), { force: true }))
    const interrupted = () => {
      remove()
      process.exit(130)
    }
    process.once("SIGINT", interrupted)
    let result
    try {
      for (const [file, text] of Object.entries(files)) write(file, text)
      result = script(command, ...extra)
    } finally {
      remove()
      process.removeListener("SIGINT", interrupted)
    }
    const caught = result.status !== 0 && (output(result).includes(PLANT) || name === "mutation" && /threshold/i.test(output(result)))
    const ok = caught && (clean === null || clean.status === 0)
    if (!caught) broken += 1
    else if (!ok) failing.add(name)
    console.log(`| ${name} | ${mistake} | ${clean === null ? "measured when added" : clean.status === 0 ? "passes" : "**FAILS**"} | ${caught ? "blocked" : "**NOT CAUGHT**"} |`)
    if (!ok) console.error(output(clean?.status ? clean : result).slice(-2000))
  }
  console.log(broken === 0 ? "\nEvery planted mistake was caught. The planted files were removed." : `\n${broken} not working. Do not rely on them yet.`)
  if (failing.size > 0) console.log(`${[...failing].join(" and ")} already fails today, without the planted mistake. See the output above and fix it first.`)
  process.exitCode = broken === 0 && failing.size === 0 ? 0 : 1
}

try {
  if (action === "plan") plan()
  else if (action === "add") add()
  else if (action === "prove") prove()
  else fail("Use: checks.mjs plan | add --only <checks> [--write] | prove")
} catch (error) {
  if (!(error instanceof Stop)) throw error
  console.error(error.message)
  process.exitCode = 1
}
