import { useId, useState } from 'react'
import { formatNumber, parseNumber, quantityOf, yieldFromAmount } from '../lib/quantity'
import type { Recipe } from '../lib/schema'

const MAX = 99

interface Props {
  recipe: Recipe
  value: number
  onChange: (value: number) => void
}

const stepButton =
  'grid size-12 shrink-0 cursor-pointer place-items-center rounded-full bg-white/12 text-2xl leading-none font-medium hover:bg-white/22 disabled:cursor-default disabled:opacity-35'
const field =
  'h-12 rounded-xl border border-white/30 bg-white/8 text-base text-white placeholder:text-white/60'

export function Scaler({ recipe, value, onChange }: Props) {
  const id = useId()
  const [available, setAvailable] = useState('')
  const measurable = recipe.ingredients.flatMap((ingredient) => {
    const quantity = quantityOf(ingredient)
    return quantity ? [{ name: ingredient.shortName ?? ingredient.name, quantity }] : []
  })
  const [selected, setSelected] = useState(0)
  const chosen = measurable[selected]
  const base = recipe.yield.amount
  const invalid = available.trim() !== '' && parseNumber(available) === null

  // Går til nærmeste hele tall, også når antallet er f.eks. 2,7.
  const step = (next: number): void => {
    setAvailable('')
    onChange(Math.min(MAX, Math.max(1, next)))
  }

  const calculate = (input: string, index: number): void => {
    setAvailable(input)
    setSelected(index)
    const amount = parseNumber(input)
    const target = measurable[index]
    if (amount !== null && target) onChange(yieldFromAmount(base, target.quantity, amount))
  }

  return (
    <section aria-label="Juster mengder" className="rounded-3xl bg-cover p-5 text-white">
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          className={stepButton}
          aria-label="Færre"
          disabled={value <= 1}
          onClick={() => step(Math.ceil(value) - 1)}
        >
          −
        </button>
        <p aria-live="polite" className="min-w-0 text-center">
          <span className="block font-display text-6xl leading-none font-extrabold text-gold tabular-nums">
            {formatNumber(value, value < 1 ? 2 : 1)}
          </span>
          <span className="mt-1 block">
            {value === 1 ? recipe.yield.singular : recipe.yield.plural}
          </span>
        </p>
        <button
          type="button"
          className={stepButton}
          aria-label="Flere"
          disabled={value >= MAX}
          onClick={() => step(Math.floor(value) + 1)}
        >
          +
        </button>
      </div>

      {chosen && (
        <div className="mt-5 border-t border-white/20 pt-4">
          <label htmlFor={`${id}-amount`} className="font-medium">
            Regn ut fra det du har
          </label>
          <div className="mt-2 flex gap-2">
            <div className="relative w-28 shrink-0">
              <input
                id={`${id}-amount`}
                inputMode="decimal"
                autoComplete="off"
                maxLength={6}
                placeholder={formatNumber(chosen.quantity.max, 2)}
                value={available}
                aria-invalid={invalid}
                aria-describedby={invalid ? `${id}-error` : undefined}
                onChange={(e) => calculate(e.target.value, selected)}
                className={`${field} w-full pr-10 pl-3`}
              />
              <span className="pointer-events-none absolute inset-y-0 right-3 grid place-items-center">
                {chosen.quantity.unit}
              </span>
            </div>
            <select
              aria-label="Ingrediens"
              value={selected}
              onChange={(e) => calculate('', Number(e.target.value))}
              className={`${field} min-w-0 flex-1 px-3`}
            >
              {measurable.map((item, index) => (
                <option key={item.name} value={index} className="bg-cover text-white">
                  {item.name}
                </option>
              ))}
            </select>
          </div>
          {invalid && (
            <p id={`${id}-error`} className="mt-2 text-sm text-gold">
              Skriv et tall større enn 0, for eksempel 3,5.
            </p>
          )}
        </div>
      )}

      {value !== base && (
        <button
          type="button"
          onClick={() => step(base)}
          className="mt-3 min-h-11 cursor-pointer font-medium text-gold underline underline-offset-4"
        >
          Tilbakestill til {formatNumber(base, 1)} {recipe.yield.plural}
        </button>
      )}
    </section>
  )
}
