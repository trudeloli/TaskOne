import { writeFile } from "node:fs/promises"
import { fileURLToPath } from "node:url"
import path from "node:path"

const API_URL = process.env.API_URL ?? "http://localhost:8000"
const outPath = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../openapi.json"
)

const res = await fetch(`${API_URL}/docs-json`)
if (!res.ok) {
  throw new Error(
    `Failed to fetch OpenAPI document: ${res.status} ${res.statusText}`
  )
}
const document = await res.json()
await writeFile(outPath, JSON.stringify(document, null, 2) + "\n")
console.log(`Wrote OpenAPI document to ${outPath}`)
