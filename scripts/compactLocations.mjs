// Converts public/pakistan-locations.json (GeoNames, verbose) into a compact
// lookup-table format used by the app: public/pakistan-locations.min.json
// Usage: node scripts/compactLocations.mjs [input.json]
import { readFileSync, writeFileSync } from 'node:fs'

const input = process.argv[2] ?? 'public/pakistan-locations.json'
const rows = JSON.parse(readFileSync(input, 'utf8'))
const tables = { p: [], d: [], t: [] }
const index = { p: new Map(), d: new Map(), t: new Map() }
const idx = (key, value) => {
  const v = value ?? ''
  if (!index[key].has(v)) { index[key].set(v, tables[key].length); tables[key].push(v) }
  return index[key].get(v)
}
const latin = /^[\p{Script=Latin}0-9 .'()\-]+$/u
const out = []
for (const row of rows) {
  if (!row.name || row.type === 'Former populated place') continue
  const aliases = (row.aliases ?? []).filter((a) => latin.test(a) && a !== row.name).slice(0, 3)
  const rec = [row.name, idx('p', row.province), idx('d', row.district), idx('t', row.type)]
  if (aliases.length) rec.push(aliases.join('|'))
  out.push(rec)
}
writeFileSync('public/pakistan-locations.min.json', JSON.stringify({ ...tables, r: out }))
console.log(`${out.length} locations written`)
