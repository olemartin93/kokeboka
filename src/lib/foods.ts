import { useEffect, useState } from 'react'
import type { Food, FoodTable } from './nutrition'

interface FoodFile {
  year: number
  nutrients: string[]
  foods: [id: string, name: string, portions: [string, number][], values: (number | null)[]][]
}

// Egen fil som først lastes når næringsinnhold skal vises.
const files = import.meta.glob<FoodFile>('../data/matvarer.json', { import: 'default' })

let cached: Promise<FoodTable> | null = null

async function read(): Promise<FoodTable> {
  const load = files['../data/matvarer.json']
  if (!load) throw new Error('Fant ikke matvarer.json')
  const file = await load()
  const foods = file.foods.map(([id, name, portions, row]): Food => {
    const values: Record<string, number> = {}
    file.nutrients.forEach((key, index) => {
      const value = row[index]
      if (value !== null && value !== undefined) values[key] = value
    })
    return {
      id,
      name,
      portions: portions.map(([label, grams]) => ({ name: label, grams })),
      values,
    }
  })
  return { year: file.year, foods, byId: new Map(foods.map((food) => [food.id, food])) }
}

export function loadFoods(): Promise<FoodTable> {
  cached ??= read().catch((error: unknown) => {
    cached = null
    throw error
  })
  return cached
}

export type FoodsState = FoodTable | 'loading' | 'error'

export function useFoods(enabled = true): FoodsState {
  const [state, setState] = useState<FoodsState>('loading')
  useEffect(() => {
    if (!enabled) return
    let active = true
    loadFoods().then(
      (table) => active && setState(table),
      () => active && setState('error'),
    )
    return () => {
      active = false
    }
  }, [enabled])
  return state
}
