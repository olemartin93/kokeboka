// Lager src/data/matvarer.json fra Matvaretabellen (CC BY 4.0). Tabellen oppdateres i januar.
// Kjør med: node scripts/matvarer.mjs <årstall>
import { writeFileSync } from 'node:fs'

const year = Number(process.argv[2])
if (!Number.isInteger(year)) throw new Error('Oppgi utgaven, f.eks. node scripts/matvarer.mjs 2026')

const nutrients = [
  'kcal', 'Fett', 'Mettet', 'Enumet', 'Flerum', 'Omega-3', 'Karbo', 'Mono+Di', 'Fiber', 'Protein',
  'NaCl', 'Alko', 'Vit A', 'Vit D', 'Vit E', 'Vit B1', 'Vit B2', 'NIAEQ', 'Vit B6', 'Folat',
  'Vit B12', 'Vit C', 'Ca', 'Fe', 'K', 'Mg', 'Zn', 'Se', 'Cu', 'P', 'I',
]

const response = await fetch('https://www.matvaretabellen.no/api/nb/foods.json')
if (!response.ok) throw new Error(`Matvaretabellen svarte ${response.status}`)
const { foods } = await response.json()

const rows = foods
  .map((food) => {
    const values = new Map(food.constituents.map((c) => [c.nutrientId, c.quantity ?? null]))
    values.set('kcal', food.calories.quantity ?? null)
    return [
      food.foodId.trim(),
      food.foodName.trim(),
      food.portions.map((p) => [p.portionName, p.quantity]),
      nutrients.map((key) => values.get(key) ?? null),
    ]
  })
  .sort((a, b) => a[1].localeCompare(b[1], 'nb'))

const body = rows.map((row) => JSON.stringify(row)).join(',\n')
writeFileSync(
  new URL('../src/data/matvarer.json', import.meta.url),
  `{"year":${year},"nutrients":${JSON.stringify(nutrients)},"foods":[\n${body}\n]}\n`,
)
console.log(`${rows.length} matvarer`)
