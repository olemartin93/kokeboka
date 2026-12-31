import { useState } from 'react'
import { itemsNutrition, updateDiary, upsert, type Meal } from '../../lib/diary'
import { scale, type FoodTable } from '../../lib/nutrition'
import { parseNumber } from '../../lib/quantity'
import { EnergyBar, EnergyHeadline } from '../NutritionPanel'
import { FoodSearch, unitLabel, unitsOf } from './FoodSearch'
import { field, primary, textButton } from './styles'

interface Row {
  key: string
  food: string
  name: string
  amount: string
  unit: string
  gramsPerUnit: number
}

interface Props {
  table: FoodTable
  meal: Meal | null
  onDone: () => void
}

const show = (value: number): string => String(value).replace('.', ',')

export function MealEditor({ table, meal, onDone }: Props) {
  const [name, setName] = useState(meal?.name ?? '')
  const [portions, setPortions] = useState(show(meal?.portions ?? 1))
  const [rows, setRows] = useState<Row[]>(
    () =>
      meal?.items.map((i) => ({ ...i, key: crypto.randomUUID(), amount: show(i.amount) })) ?? [],
  )
  const [failed, setFailed] = useState(false)
  const [confirming, setConfirming] = useState(false)

  const count = parseNumber(portions)
  const items = rows.flatMap(({ key: _key, amount, ...row }) => {
    const value = parseNumber(amount)
    return value === null ? [] : [{ ...row, amount: value }]
  })
  const complete =
    name.trim() !== '' && count !== null && rows.length > 0 && items.length === rows.length

  const change = (key: string, patch: Partial<Row>): void =>
    setRows((list) => list.map((row) => (row.key === key ? { ...row, ...patch } : row)))

  const save = (): void => {
    if (!complete || count === null) return
    const next: Meal = {
      id: meal?.id ?? crypto.randomUUID(),
      name: name.trim(),
      portions: count,
      items,
    }
    if (updateDiary((d) => ({ ...d, meals: upsert(d.meals, next) }))) onDone()
    else setFailed(true)
  }

  const remove = (): void => {
    if (!meal) return
    if (updateDiary((d) => ({ ...d, meals: d.meals.filter((m) => m.id !== meal.id) }))) onDone()
    else setFailed(true)
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        save()
      }}
      className="space-y-6"
    >
      <div className="grid grid-cols-[1fr_6rem] gap-3">
        <label className="font-medium">
          Navn
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="F.eks. Havregrøt"
            autoComplete="off"
            className={`${field} mt-1 font-normal`}
          />
        </label>
        <label className="font-medium">
          Porsjoner
          <input
            inputMode="decimal"
            value={portions}
            aria-invalid={count === null}
            onChange={(e) => setPortions(e.target.value)}
            className={`${field} mt-1 font-normal`}
          />
        </label>
      </div>

      <section>
        <h3 className="mb-2 text-lg font-bold">Ingredienser</h3>
        <ul className="mb-4 space-y-4 empty:hidden">
          {rows.map((row) => {
            const food = table.byId.get(row.food)
            const units = food ? unitsOf(food) : [{ name: row.unit, grams: row.gramsPerUnit }]
            return (
              <li key={row.key}>
                <div className="flex items-center justify-between gap-3">
                  <span className="font-medium">{row.name}</span>
                  <button
                    type="button"
                    aria-label={`Fjern ${row.name}`}
                    onClick={() => setRows((list) => list.filter((r) => r.key !== row.key))}
                    className={`${textButton} shrink-0`}
                  >
                    Fjern
                  </button>
                </div>
                <div className="grid grid-cols-[6rem_1fr] gap-2">
                  <input
                    aria-label={`Mengde ${row.name}`}
                    inputMode="decimal"
                    value={row.amount}
                    aria-invalid={parseNumber(row.amount) === null}
                    onChange={(e) => change(row.key, { amount: e.target.value })}
                    className={field}
                  />
                  <select
                    aria-label={`Enhet ${row.name}`}
                    value={row.unit}
                    onChange={(e) => {
                      const unit = units.find((u) => u.name === e.target.value)
                      if (unit) change(row.key, { unit: unit.name, gramsPerUnit: unit.grams })
                    }}
                    className={field}
                  >
                    {units.map((unit) => (
                      <option key={unit.name} value={unit.name}>
                        {unitLabel(unit)}
                      </option>
                    ))}
                  </select>
                </div>
              </li>
            )
          })}
        </ul>
        <FoodSearch
          table={table}
          onPick={(food) =>
            setRows((list) => [
              ...list,
              {
                key: crypto.randomUUID(),
                food: food.id,
                name: food.name,
                amount: '100',
                unit: 'g',
                gramsPerUnit: 1,
              },
            ])
          }
        />
      </section>

      {items.length > 0 && count !== null && (
        <section className="space-y-4 rounded-2xl border border-line bg-panel p-4">
          <h3 className="font-bold">Per porsjon</h3>
          <EnergyHeadline nutrition={scale(itemsNutrition(items, table), 1 / count)} />
          <EnergyBar nutrition={itemsNutrition(items, table)} />
        </section>
      )}

      {failed && <SaveError />}
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
        <button type="submit" disabled={!complete} className={primary}>
          Lagre måltid
        </button>
        {meal &&
          (confirming ? (
            <button type="button" onClick={remove} className={textButton}>
              Ja, slett «{meal.name}»
            </button>
          ) : (
            <button type="button" onClick={() => setConfirming(true)} className={textButton}>
              Slett måltid
            </button>
          ))}
      </div>
      {!complete && (
        <p className="text-sm text-muted">
          Fyll inn navn og minst én ingrediens. Mengder må være større enn 0.
        </p>
      )}
    </form>
  )
}

export function SaveError() {
  return (
    <p role="alert" className="font-medium text-tomato">
      Fikk ikke lagret. Nettleseren kan være full eller i privat modus.
    </p>
  )
}
