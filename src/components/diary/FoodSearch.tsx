import { useMemo, useState } from 'react'
import { normalize } from '../../lib/filter'
import type { Food, FoodTable } from '../../lib/nutrition'
import { formatNumber } from '../../lib/quantity'
import { field } from './styles'

const LIMIT = 40

/** Alle ord må treffe. Navn som begynner med søket kommer først, deretter korte navn. */
export function searchFoods(foods: Food[], query: string): Food[] {
  const text = normalize(query).trim()
  if (!text) return []
  const words = text.split(/\s+/)
  return foods
    .map((food) => ({ food, name: normalize(food.name) }))
    .filter(({ name }) => words.every((word) => name.includes(word)))
    .sort(
      (a, b) =>
        Number(b.name.startsWith(text)) - Number(a.name.startsWith(text)) ||
        a.name.length - b.name.length,
    )
    .map(({ food }) => food)
}

export function FoodSearch({ table, onPick }: { table: FoodTable; onPick: (food: Food) => void }) {
  const [query, setQuery] = useState('')
  const hits = useMemo(() => searchFoods(table.foods, query), [table, query])

  return (
    <div>
      <input
        type="search"
        aria-label="Søk etter matvare"
        placeholder="Søk etter matvare, f.eks. banan"
        autoComplete="off"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        className={field}
      />
      {query.trim() !== '' && (
        <p role="status" className="mt-2 text-sm text-muted">
          {hits.length === 0
            ? 'Fant ingen matvarer. Prøv et kortere eller mer generelt ord.'
            : hits.length > LIMIT
              ? `Viser ${LIMIT} av ${hits.length} treff`
              : `${hits.length} treff`}
        </p>
      )}
      <ul className="mt-1 divide-y divide-line">
        {hits.slice(0, LIMIT).map((food) => (
          <li key={food.id}>
            <button
              type="button"
              onClick={() => {
                onPick(food)
                setQuery('')
              }}
              className="flex min-h-14 w-full cursor-pointer items-center justify-between gap-4 py-2 text-left hover:text-tomato"
            >
              <span>{food.name}</span>
              <span className="shrink-0 text-sm text-muted tabular-nums">
                {food.values['kcal'] === undefined
                  ? 'ukjent'
                  : `${formatNumber(food.values['kcal'], 0)} kcal/100 g`}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}

/** Enhetene man kan velge for en matvare. Første er forvalgt. */
export function unitsOf(food: Food): { name: string; grams: number }[] {
  return [{ name: 'g', grams: 1 }, ...food.portions]
}

export const unitLabel = (unit: { name: string; grams: number }): string =>
  unit.name === 'g' ? 'gram' : `${unit.name} (${formatNumber(unit.grams, 1)} g)`
