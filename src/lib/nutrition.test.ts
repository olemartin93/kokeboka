import { beforeAll, describe, expect, it } from 'vitest'
import { addDays, compact, itemsNutrition, parseDiary } from './diary'
import { loadFoods } from './foods'
import {
  energyShares,
  foodNutrition,
  gramsPerUnit,
  nutrients,
  perServing,
  recipeParts,
  scale,
  sum,
  type Food,
  type FoodTable,
} from './nutrition'
import { recipes } from './recipes'

const food = (portions: Food['portions'], values: Food['values'] = {}): Food => ({
  id: 'x',
  name: 'x',
  portions,
  values,
})

let table: FoodTable
beforeAll(async () => {
  table = await loadFoods()
})

describe('beregning', () => {
  it('regner fra 100 g og summerer', () => {
    const a = foodNutrition(food([], { kcal: 200, Fett: 10 }), 50)
    expect(a.values).toMatchObject({ kcal: 100, Fett: 5 })
    const total = sum([a, scale(a, 2)])
    expect(total.grams).toBe(150)
    expect(total.values).toMatchObject({ kcal: 300, Fett: 15 })
  })

  it('merker næringsstoffer uten data i stedet for å regne dem som null', () => {
    const known = foodNutrition(food([], { Fe: 1 }), 100)
    expect(known.missing).toContain('I')
    expect(known.missing).not.toContain('Fe')
  })

  it('fordeler energien', () => {
    const shares = energyShares(foodNutrition(food([], { Karbo: 45, Fett: 20, Protein: 10 }), 100))
    expect(shares.map((s) => [s.key, Math.round(s.share * 100)])).toEqual([
      ['carbs', 45],
      ['fat', 45],
      ['protein', 10],
    ])
    expect(energyShares(sum([])).every((s) => s.share === 0)).toBe(true)
  })

  it('finner vekt per enhet', () => {
    const f = food([{ name: 'desiliter', grams: 60 }])
    expect(gramsPerUnit('ss', f)).toBeCloseTo(9)
    expect(gramsPerUnit('l', f)).toBeCloseTo(600)
    expect(gramsPerUnit('ts', food([{ name: 'spiseskje', grams: 9 }]))).toBeCloseTo(3)
    expect(gramsPerUnit('stk', f)).toBeNull()
    expect(gramsPerUnit('dl', food([]))).toBeNull()
  })
})

describe('oppskrifter', () => {
  it('alle har næringsinnhold for hver ingrediens med mengde', () => {
    for (const recipe of recipes) {
      const parts = recipeParts(recipe, table)
      expect(parts.length, recipe.id).toBe(recipe.ingredients.filter((i) => 'unit' in i).length)
      expect(perServing(recipe, table).values['kcal'], recipe.id).toBeGreaterThan(0)
    }
  })

  it('peppersaus stemmer med håndregning', () => {
    const recipe = recipes.find((r) => r.id === 'saus/peppersaus')
    if (!recipe) throw new Error('mangler')
    // 300 g kremfløte, 4,5 g pepper, 34 g soyasaus, 6 g maisstivelse
    const kcal = (300 * 353 + 4.5 * 277 + 34 * 84 + 6 * 355) / 100 / 8
    expect(perServing(recipe, table).values['kcal']).toBeCloseTo(kcal, 5)
  })
})

it('tabellen har alle næringsstoffene appen viser', () => {
  for (const { key } of nutrients)
    expect(
      table.foods.some((f) => (f.values[key] ?? 0) > 0),
      key,
    ).toBe(true)
})

describe('dagbok', () => {
  it('overlever lagring og avviser ødelagte data', () => {
    const [first] = table.foods
    if (!first) throw new Error('mangler')
    const perUnit = compact(foodNutrition(first, 1))
    const diary = {
      entries: [
        {
          id: '1',
          date: '2026-12-31',
          slot: 'Middag' as const,
          name: 'x',
          amount: 2,
          unit: 'g',
          perUnit,
        },
      ],
      meals: [],
    }
    expect(parseDiary(JSON.stringify(diary))).toEqual(diary)
    expect(parseDiary(null)).toEqual({ entries: [], meals: [] })
    expect(parseDiary('{')).toBeNull()
    expect(parseDiary('{"entries":[{}],"meals":[]}')).toBeNull()
  })

  it('regner eget måltid', () => {
    const item = {
      food: '08.019',
      name: 'Olivenolje',
      amount: 2,
      unit: 'spiseskje',
      gramsPerUnit: 10,
    }
    expect(itemsNutrition([item], table).values['kcal']).toBeCloseTo(892 * 0.2)
  })

  it('går over måneds- og årsskifte', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01')
    expect(addDays('2026-03-29', -1)).toBe('2026-03-28')
  })
})
