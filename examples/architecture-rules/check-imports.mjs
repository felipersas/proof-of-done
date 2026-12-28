/**
 * Architecture test with no dependencies: node check-imports.mjs <architecture.json>
 * It finds imports with patterns, not a real parser. For a large project, prefer the tools listed in the guide.
 */
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs"
import path from "node:path"

const SOURCE = /\.(ts|tsx|js|jsx|mjs|cjs)$/
const IMPORTS = [
  /^\s*(?:import|export)\b[^'";]*?\bfrom\s*['"]([^'"]+)['"]/gm,
  /^\s*import\s*['"]([^'"]+)['"]/gm,
  /\b(?:import|require)\s*\(\s*['"]([^'"]+)['"]/g,
]

const configPath = path.resolve(process.argv[2] ?? "architecture.json")
const root = path.dirname(configPath)
const { source = "src", aliases = {}, layers, packages = {}, baseline = [] } = JSON.parse(readFileSync(configPath, "utf8"))

const toPosix = (file) => path.relative(root, file).split(path.sep).join("/")
const inside = (file, folder) => file === folder || file.startsWith(`${folder}/`)
const layerOf = (file) => Object.keys(layers).find((name) => inside(file, layers[name].path))

function sourceFiles(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) return entry.name === "node_modules" ? [] : sourceFiles(full)
    return SOURCE.test(entry.name) ? [full] : []
  })
}

/** The project file an import points to, or null for a package. */
function resolveImport(from, specifier) {
  const alias = Object.keys(aliases).find((prefix) => specifier.startsWith(prefix))
  if (!specifier.startsWith(".") && !alias) return null
  const base = alias
    ? path.join(root, aliases[alias], specifier.slice(alias.length))
    : path.resolve(path.dirname(from), specifier)
  const stem = base.replace(/\.(js|jsx|mjs|cjs)$/, "")
  const extensions = [".ts", ".tsx", ".js", ".jsx", ".mjs", ".cjs"]
  const candidates = [base, ...extensions.map((ext) => stem + ext), ...extensions.map((ext) => path.join(base, `index${ext}`))]
  return toPosix(candidates.find((file) => existsSync(file) && statSync(file).isFile()) ?? base)
}

const violations = []
const report = (key, message) => violations.push({ key, message })
const graph = new Map()

const files = sourceFiles(path.join(root, source))
if (files.length === 0) {
  console.error(`No source files found in ${source}: the check is not looking at anything.`)
  process.exit(1)
}

for (const full of files) {
  const file = toPosix(full)
  const layer = layerOf(file)
  if (!layer) report(`${file} -> (no layer)`, `${file} belongs to no layer. Move it into one, or declare the new layer.`)

  const text = readFileSync(full, "utf8")
  const specifiers = new Set(IMPORTS.flatMap((pattern) => [...text.matchAll(pattern)].map((match) => match[1])))
  graph.set(file, new Set())

  for (const specifier of specifiers) {
    const target = resolveImport(full, specifier)

    if (target === null) {
      const name = Object.keys(packages).find((item) => specifier === item || specifier.startsWith(`${item}/`))
      if (name && !packages[name].onlyIn.some((folder) => inside(file, folder))) {
        report(`${file} -> ${name}`, `${file} cannot import "${name}". ${packages[name].instead}`)
      }
      continue
    }

    graph.get(file).add(target)
    const targetLayer = layerOf(target)
    if (!layer || !targetLayer || layer === targetLayer) continue
    if (!layers[layer].mayImport.includes(targetLayer)) {
      const allowed = layers[layer].mayImport.join(", ") || "nothing outside itself"
      report(`${file} -> ${target}`, `${file} (${layer}) cannot import ${target} (${targetLayer}). ${layer} may import: ${allowed}.`)
    }
  }
}

function reportCycles() {
  const state = new Map()
  const visit = (file, trail) => {
    if (state.get(file) === "done") return
    if (state.get(file) === "open") {
      const cycle = [...trail.slice(trail.indexOf(file)), file]
      const start = [...cycle].sort()[0]
      report(`cycle: ${start}`, `Import cycle: ${cycle.join(" -> ")}. Move what they share into a third file.`)
      return
    }
    state.set(file, "open")
    for (const next of graph.get(file) ?? []) visit(next, [...trail, file])
    state.set(file, "done")
  }
  for (const file of graph.keys()) visit(file, [])
}
reportCycles()

const found = new Set(violations.map(({ key }) => key))
const problems = violations.filter(({ key }) => !baseline.includes(key)).map(({ message }) => message)
for (const key of baseline.filter((item) => !found.has(item))) {
  problems.push(`Already fixed: remove "${key}" from the baseline, so it cannot come back.`)
}

if (problems.length > 0) {
  console.error(problems.join("\n"))
  process.exit(1)
}
console.log(`${files.length} files checked, ${baseline.length} known violations left.`)
