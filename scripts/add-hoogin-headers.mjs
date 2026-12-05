import { readFile, writeFile } from "node:fs/promises"
import { basename, dirname, extname, join } from "node:path"
import { fileURLToPath } from "node:url"

const here = dirname(fileURLToPath(import.meta.url))
const registryDir = join(here, "..", "registry", "ui")
const registry = JSON.parse(await readFile(join(registryDir, "registry.json"), "utf8"))

const jsExtensions = new Set([".ts", ".tsx", ".js", ".jsx", ".mjs"])
const cssExtensions = new Set([".css", ".scss"])
const skippedExtensions = new Set([".md", ".mdx", ".json"])

// A path listed by more than one item has no single header; skip it.
const owners = new Map()
for (const item of registry.items) {
  for (const file of item.files ?? []) {
    const names = owners.get(file.path) ?? []
    names.push(item.name)
    owners.set(file.path, names)
  }
}

const headerFor = (name) =>
  `@hoogin/${name} — do not edit; to change it, fork it (see the shadcn-hoogin skill)`

const lineFor = (extension, name) =>
  cssExtensions.has(extension)
    ? `/* ${headerFor(name)} */`
    : `// ${headerFor(name)}`

const added = []
const replaced = []
const already = []
const skipped = []

const seen = new Set()

for (const item of registry.items) {
  for (const file of item.files ?? []) {
    if (seen.has(file.path)) continue
    seen.add(file.path)

    const path = join(registryDir, file.path)
    const extension = extname(file.path)

    if (owners.get(file.path).length > 1) {
      skipped.push([file.path, `listed by multiple items: ${owners.get(file.path).join(", ")}`])
      continue
    }
    if (skippedExtensions.has(extension) || basename(file.path) === "SKILL.md") {
      skipped.push([file.path, `skipped ${extension} file`])
      continue
    }
    if (!jsExtensions.has(extension) && !cssExtensions.has(extension)) {
      skipped.push([file.path, `unsupported extension ${extension}`])
      continue
    }

    const content = await readFile(path, "utf8")
    const eol = content.includes("\r\n") ? "\r\n" : "\n"
    const newlineAt = content.indexOf("\n")
    const firstLine = (newlineAt === -1 ? content : content.slice(0, newlineAt)).replace(/\r$/, "")
    const headerLine = lineFor(extension, item.name)

    if (firstLine === headerLine) {
      already.push(file.path)
      continue
    }

    if (/^(?:\/\/|\/\*)\s*@hoogin\//.test(firstLine)) {
      const carriageReturn = content.slice(0, newlineAt).endsWith("\r") ? "\r" : ""
      const rest = newlineAt === -1 ? "" : content.slice(newlineAt)
      await writeFile(path, headerLine + carriageReturn + rest)
      replaced.push(file.path)
      continue
    }

    await writeFile(path, headerLine + eol + content)
    added.push(file.path)
  }
}

const report = (label, paths) => {
  console.log(`${label} (${paths.length})`)
  for (const path of paths) console.log(`  ${Array.isArray(path) ? path.join(" — ") : path}`)
}

console.log(`Added headers: ${added.length}`)
console.log(`Replaced headers: ${replaced.length}`)
console.log(`Already correct: ${already.length}`)
console.log(`Skipped: ${skipped.length}`)
report("Added", added)
report("Replaced", replaced)
report("Already correct", already)
report("Skipped", skipped)
