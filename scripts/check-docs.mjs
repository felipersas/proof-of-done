/** Fails when a link is broken, a Mermaid block is unclosed or the two languages stop matching. */
import { existsSync, readFileSync, readdirSync } from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const problems = []

function markdownFiles(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    if (entry.name === ".git" || entry.name === "node_modules") return []
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) return markdownFiles(full)
    return entry.name.endsWith(".md") ? [full] : []
  })
}

const withoutCode = (text) => text.replace(/```[\s\S]*?```/g, "").replace(/`[^`\n]*`/g, "")

const slug = (heading) =>
  heading
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s_-]/gu, "")
    .trim()
    .replace(/\s/g, "-")

const anchors = (file) => [...withoutCode(readFileSync(file, "utf8")).matchAll(/^#{1,6}\s+(.+)$/gm)].map((match) => slug(match[1]))

const files = markdownFiles(root)
if (files.length === 0) problems.push("No Markdown files found: the check is not looking at anything.")

for (const file of files) {
  const text = readFileSync(file, "utf8")
  const name = path.relative(root, file)
  if ((text.match(/^```/gm) ?? []).length % 2 !== 0) problems.push(`${name}: code block not closed`)

  for (const [, target] of withoutCode(text).matchAll(/\]\(([^)\s]+)\)/g)) {
    if (/^(https?:|mailto:)/.test(target)) continue
    const [relative, anchor] = target.split("#")
    const destination = relative ? path.resolve(path.dirname(file), relative) : file
    if (!existsSync(destination)) problems.push(`${name}: broken link ${target}`)
    else if (anchor && !anchors(destination).includes(anchor)) problems.push(`${name}: missing section ${target}`)
  }
}

/** What must be the same in both languages: headings by level, diagrams, table rows and list items. */
function shape(file) {
  const text = readFileSync(file, "utf8")
  const count = (pattern) => (text.match(pattern) ?? []).length
  return {
    headings: (withoutCode(text).match(/^#{1,6}(?=\s)/gm) ?? []).map((mark) => mark.length).join(""),
    diagrams: count(/^```mermaid$/gm),
    rows: count(/^\|/gm),
    items: count(/^\s*(-|\d+\.)\s/gm),
    folds: count(/^<details>$/gm),
    foldsClosed: count(/^<\/details>$/gm),
  }
}

const pairs = files
  .filter((file) => file.includes(`${path.sep}en${path.sep}`))
  .map((file) => [file, file.replace(`${path.sep}en${path.sep}`, `${path.sep}pt-BR${path.sep}`)])
pairs.push(
  ...files.filter((file) => path.basename(file) === "README.md").map((file) => [file, file.replace(/README\.md$/, "README.pt-BR.md")]),
)

const same = (a, b) => readFileSync(path.join(root, a), "utf8") === readFileSync(path.join(root, b), "utf8")
const copies = "skills/setup-project/assets/hooks"
for (const hook of readdirSync(path.join(root, "hooks")).filter((file) => /^(?!.*\.test\.).*\.mjs$/.test(file))) {
  if (!existsSync(path.join(root, copies, hook)) || !same(`hooks/${hook}`, `${copies}/${hook}`)) {
    problems.push(`${copies}/${hook}: different from hooks/${hook}. Copy the original over it.`)
  }
}

const version = (file) => JSON.parse(readFileSync(path.join(root, file), "utf8")).version
if (version("package.json") !== version(".claude-plugin/plugin.json")) problems.push("package.json and .claude-plugin/plugin.json have different versions.")

const skillsDir = path.join(root, "skills")
const skills = readdirSync(skillsDir, { withFileTypes: true }).filter((entry) => entry.isDirectory())
const catalogs = ["README.md", "README.pt-BR.md"].map((name) => [name, readFileSync(path.join(skillsDir, name), "utf8")])
for (const { name } of skills) {
  const text = readFileSync(path.join(skillsDir, name, "SKILL.md"), "utf8")
  if (!text.startsWith(`---\nname: ${name}\ndescription: `)) problems.push(`skills/${name}: name and description must open the file`)
  for (const [catalog, content] of catalogs) {
    if (!content.includes(`](${name}/SKILL.md)`)) problems.push(`skills/${catalog}: ${name} is not listed`)
  }
}

for (const [english, portuguese] of pairs) {
  const name = path.relative(root, portuguese)
  if (!existsSync(portuguese)) {
    problems.push(`${name}: translation missing`)
    continue
  }
  const [a, b] = [shape(english), shape(portuguese)]
  for (const key of Object.keys(a)) {
    if (a[key] !== b[key]) problems.push(`${name}: ${key} differ from the English version (${a[key]} and ${b[key]})`)
  }
}

for (const file of files.filter((candidate) => candidate.includes(`${path.sep}pt-BR${path.sep}`))) {
  const english = file.replace(`${path.sep}pt-BR${path.sep}`, `${path.sep}en${path.sep}`)
  if (!existsSync(english)) problems.push(`${path.relative(root, file)}: no English version`)
}

if (problems.length > 0) {
  console.error(problems.join("\n"))
  process.exit(1)
}
console.log(`${files.length} files and ${pairs.length} translated pairs checked, ${skills.length} skills listed.`)
