import { useSyncExternalStore } from 'react'
import * as z from 'zod/mini'
import { foodNutrition, scale, sum, type FoodTable, type Nutrition } from './nutrition'

export const slots = ['Frokost', 'Lunsj', 'Middag', 'Kveldsmat', 'Mellommåltid'] as const
export type Slot = (typeof slots)[number]

const positive = z.number().check(z.positive())

const nutritionSchema = z.object({
  grams: z.number(),
  values: z.record(z.string(), z.number()),
  missing: z.array(z.string()),
})

const entrySchema = z.object({
  id: z.string(),
  date: z.string(),
  slot: z.enum(slots),
  name: z.string(),
  amount: positive,
  unit: z.string(),
  /** Næring for én enhet, lagret her så gamle dager ikke endres når en oppskrift gjør det. */
  perUnit: nutritionSchema,
})

const itemSchema = z.object({
  food: z.string(),
  name: z.string(),
  amount: positive,
  unit: z.string(),
  gramsPerUnit: positive,
})

const mealSchema = z.object({
  id: z.string(),
  name: z.string(),
  portions: positive,
  items: z.array(itemSchema),
})

const diarySchema = z.object({ entries: z.array(entrySchema), meals: z.array(mealSchema) })

export type Entry = z.infer<typeof entrySchema>
export type MealItem = z.infer<typeof itemSchema>
export type Meal = z.infer<typeof mealSchema>
export type Diary = z.infer<typeof diarySchema>

const KEY = 'kokeboka:dagbok'
const empty: Diary = { entries: [], meals: [] }

export function parseDiary(raw: string | null): Diary | null {
  if (raw === null) return empty
  try {
    const result = diarySchema.safeParse(JSON.parse(raw))
    return result.success ? result.data : null
  } catch {
    return null
  }
}

function read(): Diary {
  try {
    const raw = localStorage.getItem(KEY)
    const diary = parseDiary(raw)
    if (diary) return diary
    // Tar vare på uleselige data i stedet for å skrive over dem.
    if (raw !== null) localStorage.setItem(`${KEY}:uleselig`, raw)
  } catch {
    // Lagring er blokkert. Feilen vises når noe skal lagres.
  }
  return empty
}

let current: Diary | null = null
const listeners = new Set<() => void>()
const notify = () => listeners.forEach((listener) => listener())

function subscribe(listener: () => void): () => void {
  // Endringer fra en annen fane.
  const onStorage = (event: StorageEvent) => {
    if (event.key !== KEY && event.key !== null) return
    current = read()
    notify()
  }
  listeners.add(listener)
  window.addEventListener('storage', onStorage)
  return () => {
    listeners.delete(listener)
    window.removeEventListener('storage', onStorage)
  }
}

const snapshot = (): Diary => (current ??= read())

export function useDiary(): Diary {
  return useSyncExternalStore(subscribe, snapshot)
}

/** Returnerer false hvis endringen ikke kunne lagres. Da er dagboken uendret. */
export function updateDiary(change: (diary: Diary) => Diary): boolean {
  const next = change(snapshot())
  try {
    localStorage.setItem(KEY, JSON.stringify(next))
  } catch {
    return false
  }
  current = next
  notify()
  // Ber nettleseren om ikke å rydde bort dagboken.
  void navigator.storage?.persist?.().catch(() => false)
  return true
}

export const upsert = <T extends { id: string }>(list: T[], item: T): T[] =>
  list.some((x) => x.id === item.id)
    ? list.map((x) => (x.id === item.id ? item : x))
    : [...list, item]

/** Fem gjeldende sifre holder, og sparer plass i lagringen. */
export function compact(nutrition: Nutrition): Nutrition {
  const round = (value: number) => Number(value.toPrecision(5))
  return {
    grams: round(nutrition.grams),
    values: Object.fromEntries(Object.entries(nutrition.values).map(([k, v]) => [k, round(v)])),
    missing: nutrition.missing,
  }
}

/** Næring for hele måltidet. Matvarer som er fjernet fra tabellen, hoppes over. */
export function itemsNutrition(items: MealItem[], table: FoodTable): Nutrition {
  return sum(
    items.flatMap((item) => {
      const food = table.byId.get(item.food)
      return food ? [foodNutrition(food, item.amount * item.gramsPerUnit)] : []
    }),
  )
}

export const entryNutrition = (entry: Entry): Nutrition => scale(entry.perUnit, entry.amount)

/** Lokal dato som ÅÅÅÅ-MM-DD. */
export function toDateKey(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

/** Midt på dagen, så sommertid ikke kan flytte datoen. */
export const fromDateKey = (key: string): Date => new Date(`${key}T12:00:00`)

export function addDays(key: string, days: number): string {
  const date = fromDateKey(key)
  date.setDate(date.getDate() + days)
  return toDateKey(date)
}
