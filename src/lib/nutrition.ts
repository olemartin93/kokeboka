import { quantityOf } from './quantity'
import type { Recipe, Unit } from './schema'

export interface Food {
  id: string
  name: string
  portions: { name: string; grams: number }[]
  /** Per 100 g. Næringsstoffer uten verdi i Matvaretabellen mangler. */
  values: Record<string, number>
}

export interface FoodTable {
  year: number
  foods: Food[]
  byId: Map<string, Food>
}

export interface Nutrition {
  grams: number
  values: Record<string, number>
  /** Næringsstoffer der minst én matvare mangler data, så summen er for lav. */
  missing: string[]
}

export interface Part {
  name: string
  nutrition: Nutrition
}

export type NutrientGroup = 'macro' | 'vitamin' | 'mineral'

export interface Nutrient {
  key: string
  name: string
  unit: 'g' | 'mg' | 'µg'
  group: NutrientGroup
  /** Undergruppe av raden over, f.eks. mettet fett. */
  sub?: boolean
  reference?: number
}

export const REFERENCE_KCAL = 2000

/**
 * Referanseinntak for voksne fra matinformasjonsforskriften (EU 1169/2011, vedlegg XIII).
 * Fiber har ikke referanseinntak der. 25 g er nedre grense i de norske kostrådene.
 */
export const nutrients: Nutrient[] = [
  { key: 'Fett', name: 'Fett', unit: 'g', group: 'macro', reference: 70 },
  { key: 'Mettet', name: 'Mettet', unit: 'g', group: 'macro', sub: true, reference: 20 },
  { key: 'Enumet', name: 'Enumettet', unit: 'g', group: 'macro', sub: true },
  { key: 'Flerum', name: 'Flerumettet', unit: 'g', group: 'macro', sub: true },
  { key: 'Omega-3', name: 'Omega-3', unit: 'g', group: 'macro', sub: true },
  { key: 'Karbo', name: 'Karbohydrat', unit: 'g', group: 'macro', reference: 260 },
  { key: 'Mono+Di', name: 'Sukkerarter', unit: 'g', group: 'macro', sub: true, reference: 90 },
  { key: 'Fiber', name: 'Kostfiber', unit: 'g', group: 'macro', reference: 25 },
  { key: 'Protein', name: 'Protein', unit: 'g', group: 'macro', reference: 50 },
  { key: 'NaCl', name: 'Salt', unit: 'g', group: 'macro', reference: 6 },
  { key: 'Vit A', name: 'Vitamin A', unit: 'µg', group: 'vitamin', reference: 800 },
  { key: 'Vit D', name: 'Vitamin D', unit: 'µg', group: 'vitamin', reference: 5 },
  { key: 'Vit E', name: 'Vitamin E', unit: 'mg', group: 'vitamin', reference: 12 },
  { key: 'Vit C', name: 'Vitamin C', unit: 'mg', group: 'vitamin', reference: 80 },
  { key: 'Vit B1', name: 'Tiamin (B1)', unit: 'mg', group: 'vitamin', reference: 1.1 },
  { key: 'Vit B2', name: 'Riboflavin (B2)', unit: 'mg', group: 'vitamin', reference: 1.4 },
  { key: 'NIAEQ', name: 'Niacin (B3)', unit: 'mg', group: 'vitamin', reference: 16 },
  { key: 'Vit B6', name: 'Vitamin B6', unit: 'mg', group: 'vitamin', reference: 1.4 },
  { key: 'Folat', name: 'Folat (B9)', unit: 'µg', group: 'vitamin', reference: 200 },
  { key: 'Vit B12', name: 'Vitamin B12', unit: 'µg', group: 'vitamin', reference: 2.5 },
  { key: 'Ca', name: 'Kalsium', unit: 'mg', group: 'mineral', reference: 800 },
  { key: 'Fe', name: 'Jern', unit: 'mg', group: 'mineral', reference: 14 },
  { key: 'K', name: 'Kalium', unit: 'mg', group: 'mineral', reference: 2000 },
  { key: 'Mg', name: 'Magnesium', unit: 'mg', group: 'mineral', reference: 375 },
  { key: 'P', name: 'Fosfor', unit: 'mg', group: 'mineral', reference: 700 },
  { key: 'Zn', name: 'Sink', unit: 'mg', group: 'mineral', reference: 10 },
  { key: 'Cu', name: 'Kobber', unit: 'mg', group: 'mineral', reference: 1 },
  { key: 'Se', name: 'Selen', unit: 'µg', group: 'mineral', reference: 55 },
  { key: 'I', name: 'Jod', unit: 'µg', group: 'mineral', reference: 150 },
]

const allKeys = ['kcal', 'Alko', ...nutrients.map((n) => n.key)]

export function foodNutrition(food: Food, grams: number): Nutrition {
  const values: Record<string, number> = {}
  const missing: string[] = []
  for (const key of allKeys) {
    const per100 = food.values[key]
    if (per100 === undefined) missing.push(key)
    values[key] = ((per100 ?? 0) * grams) / 100
  }
  return { grams, values, missing }
}

export function sum(list: Nutrition[]): Nutrition {
  const values: Record<string, number> = {}
  for (const key of allKeys) values[key] = list.reduce((n, item) => n + (item.values[key] ?? 0), 0)
  return {
    grams: list.reduce((n, item) => n + item.grams, 0),
    values,
    missing: [...new Set(list.flatMap((item) => item.missing))],
  }
}

export function scale(nutrition: Nutrition, factor: number): Nutrition {
  return {
    grams: nutrition.grams * factor,
    values: Object.fromEntries(
      Object.entries(nutrition.values).map(([key, value]) => [key, value * factor]),
    ),
    missing: nutrition.missing,
  }
}

export interface EnergyShare {
  key: 'carbs' | 'fat' | 'protein' | 'alcohol'
  name: string
  grams: number
  /** Andel av energien, 0–1. */
  share: number
}

/** Energifordeling med standardfaktorene 4/9/4/7 kcal per gram, og 2 for fiber. */
export function energyShares({ values }: Nutrition): EnergyShare[] {
  const of = (key: string): number => values[key] ?? 0
  const rows = [
    {
      key: 'carbs',
      name: 'Karbohydrat',
      grams: of('Karbo') + of('Fiber'),
      kcal: of('Karbo') * 4 + of('Fiber') * 2,
    },
    { key: 'fat', name: 'Fett', grams: of('Fett'), kcal: of('Fett') * 9 },
    { key: 'protein', name: 'Protein', grams: of('Protein'), kcal: of('Protein') * 4 },
    { key: 'alcohol', name: 'Alkohol', grams: of('Alko'), kcal: of('Alko') * 7 },
  ] as const
  const total = rows.reduce((n, row) => n + row.kcal, 0)
  return rows
    .filter((row) => row.key !== 'alcohol' || row.kcal > 0)
    .map(({ kcal, ...row }) => ({ ...row, share: total > 0 ? kcal / total : 0 }))
}

/** Gram per enhet fra porsjonene i Matvaretabellen, omregnet mellom ts, ss og dl ved behov. */
export function gramsPerUnit(unit: Unit, food: Food): number | null {
  if (unit === 'g') return 1
  if (unit === 'kg') return 1000

  const portion = (name: string) => food.portions.find((p) => p.name === name)?.grams
  if (unit === 'knivsodd') return null
  if (unit === 'stk') return portion('stk') ?? portion('stk (middels)') ?? null

  const dl = portion('desiliter')
  const ss = portion('spiseskje')
  const ts = portion('teskje')
  if (unit === 'ts' && ts) return ts
  if (unit === 'ss' && ss) return ss

  const ml = dl ? dl / 100 : ss ? ss / 15 : ts ? ts / 5 : null
  if (ml === null) return null
  return ml * { ml: 1, dl: 100, l: 1000, ts: 5, ss: 15 }[unit]
}

/** Næring per ingrediens i hele oppskriften. Fra–til-mengder regnes som midt imellom. */
export function recipeParts(recipe: Recipe, table: FoodTable): Part[] {
  return recipe.ingredients.flatMap((ingredient) => {
    const quantity = quantityOf(ingredient)
    if (!quantity || !('food' in ingredient)) return []

    const food = table.byId.get(ingredient.food)
    if (!food) throw new Error(`${recipe.id}: fant ikke matvare ${ingredient.food}`)
    const perUnit = ingredient.gramsPerUnit ?? gramsPerUnit(quantity.unit, food)
    if (perUnit === null) {
      throw new Error(
        `${recipe.id}: «${ingredient.name}» trenger gramsPerUnit for ${quantity.unit}`,
      )
    }
    const amount = (quantity.min + quantity.max) / 2
    return [
      {
        name: ingredient.shortName ?? ingredient.name,
        nutrition: foodNutrition(food, amount * perUnit),
      },
    ]
  })
}

/** Næring for én pizza, porsjon e.l. */
export function perServing(recipe: Recipe, table: FoodTable): Nutrition {
  return scale(sum(recipeParts(recipe, table).map((p) => p.nutrition)), 1 / recipe.yield.amount)
}
