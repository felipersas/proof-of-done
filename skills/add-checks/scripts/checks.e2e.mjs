/** Installs the real tools in a small TypeScript project that already has problems. Needs the network. */
import assert from "node:assert/strict"
import { spawnSync } from "node:child_process"
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import path from "node:path"
import { after, before, describe, it } from "node:test"
import { fileURLToPath } from "node:url"

const script = path.join(path.dirname(fileURLToPath(import.meta.url)), "checks.mjs")
const root = mkdtempSync(path.join(tmpdir(), "add-checks-e2e-"))
const exec = (program, ...args) => spawnSync(program, args, { cwd: root, encoding: "utf8" })
const checks = (action, ...args) => exec("node", script, action, root, ...args)
const check = (name, ...args) => exec("npm", "run", `check:${name}`, ...(args.length > 0 ? ["--", ...args] : []))
const read = (file) => readFileSync(path.join(root, file), "utf8")

function save(file, text) {
  mkdirSync(path.dirname(path.join(root, file)), { recursive: true })
  writeFileSync(path.join(root, file), typeof text === "string" ? text : JSON.stringify(text, null, 2))
}

const branches = (name, count) =>
  `export function ${name}(n: number) {\n${Array.from({ length: count }, (_, i) => `  if (n === ${i}) return ${i}`).join("\n")}\n  return -1\n}\n`

before(() => {
  save("package.json", { name: "e2e", private: true, type: "module", main: "src/ui/page.ts", scripts: { test: "vitest run" } })
  save("tsconfig.json", { compilerOptions: { strict: true, module: "esnext", moduleResolution: "bundler", target: "es2022", noEmit: true, paths: { "@/*": ["./src/*"] } }, include: ["src"] })
  save("src/data/db.ts", "export const rows = [1, 2]\n")
  save("src/services/old.ts", branches("old", 30))
  save("src/services/loose.ts", "export const loose = (value: any) => value\n")
  save("src/services/price.ts", "export const discount = (total: number, percent: number) => total - (total * percent) / 100\nexport const free = (total: number) => total > 100\n")
  save("src/services/price.test.ts", 'import { expect, it } from "vitest"\nimport { discount, free } from "./price"\nit("discount", () => expect(discount(200, 10)).toBe(180))\nit("free", () => expect(free(500)).toBeDefined())\n')
  save("src/ui/page.ts", 'import { rows } from "../data/db"\nimport { old } from "../services/old"\nimport { discount } from "../services/price"\nexport const page = () => rows.map((row) => old(discount(row, 1)))\n')
  save(".claude/verify.json", { onStop: [{ name: "tests", command: ["npm", "run", "test"] }] })
  // npm 10 fails to resolve the optional peers of vitest 4.
  save(".npmrc", "legacy-peer-deps=true\n")
  const install = exec("npm", "install", "--save-dev", "typescript@5", "vitest@4")
  assert.equal(install.status, 0, install.stderr)
})

after(() => rmSync(root, { recursive: true, force: true }))

describe("in a project that already has problems", () => {
  it("installs everything and records the old problems", () => {
    const result = checks("add", "--only", "complexity,type-safety,imports,dead-code,mutation", "--critical", "src/services/price.ts", "--forbid", "src/ui->src/data: Go through src/services.", "--ci", "--write")
    assert.equal(result.status, 0, result.stdout + result.stderr)
    assert.match(result.stdout, /complexity: 1 existing violations/)
    assert.match(result.stdout, /imports: 1 existing violations/)
    assert.match(result.stdout, /type-safety: 1 existing violations recorded\. strict mode is now required$/m)
    assert.match(read(".github/workflows/checks.yml"), /npm run check:mutation/)
  })

  it("the weak test shows in the mutation score", () => {
    const score = JSON.parse(read("stryker.config.json")).thresholds.break
    assert.ok(score > 1 && score < 80, `score ${score}`)
  })

  it("catches every planted mistake and removes it", () => {
    const { stdout, stderr, status } = checks("prove")
    assert.equal(status, 0, stdout + stderr)
    assert.equal(stdout.match(/\| blocked \|/g).length, 6)
    assert.equal(readdirSync(path.join(root, "src"), { recursive: true }).some((file) => file.includes("plant")), false)
  })

  it("catches a forbidden import through an alias, and says what to use", () => {
    save("src/ui/other.ts", 'import { rows } from "@/data/db"\nexport const other = rows\n')
    const { stdout, status } = check("imports")
    rmSync(path.join(root, "src/ui/other.ts"))
    assert.notEqual(status, 0)
    assert.match(stdout, /Go through src\/services/)
  })

  it("a comment does not turn the limit off", () => {
    save("src/services/new.ts", `/* eslint-disable */\n${branches("fresh", 30)}`)
    const { status } = check("complexity")
    rmSync(path.join(root, "src/services/new.ts"))
    assert.notEqual(status, 0)
  })

  it("catches a forgotten await, and a value that strict mode refuses", () => {
    save("src/services/forgot.ts", "const send = async () => 1\nexport function go() {\n  send()\n}\n")
    const forgotten = check("type-safety")
    save("src/services/forgot.ts", "export const size = (text: string | null) => text.length\n")
    const nullable = check("type-safety")
    rmSync(path.join(root, "src/services/forgot.ts"))
    assert.match(forgotten.stdout, /no-floating-promises/)
    assert.match(nullable.stdout, /possibly 'null'/)
    assert.equal(check("type-safety").status, 0)
  })

  it("asks to lower the baseline when an old problem is fixed", () => {
    save("src/services/old.ts", "export const old = (n: number) => n\n")
    assert.notEqual(check("complexity").status, 0)
    assert.equal(check("complexity", "--prune-suppressions").status, 0)
    assert.deepEqual(JSON.parse(read("eslint.complexity.baseline.json")), {})
    save("src/services/old.ts", branches("old", 30))
    assert.notEqual(check("complexity").status, 0)
  })

  it("connects the fast checks to the agent, and leaves the slow ones to CI", () => {
    const verify = JSON.parse(read(".claude/verify.json"))
    assert.deepEqual(verify.onStop.map(({ name }) => name), ["tests", "complexity", "type-safety", "imports"])
    assert.ok(verify.protect.includes("stryker.config.json"))
  })

  it("running again changes nothing", () => {
    const before = read("package.json")
    assert.match(checks("add", "--only", "complexity,imports,dead-code", "--write").stdout, /Nothing to do/)
    assert.equal(read("package.json"), before)
  })
})
