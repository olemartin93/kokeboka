import { useState } from 'react'
import {
  compact,
  itemsNutrition,
  slots,
  updateDiary,
  upsert,
  useDiary,
  type Entry,
  type Meal,
  type Slot,
} from '../../lib/diary'
import { filterRecipes, noFilters } from '../../lib/filter'
import {
  foodNutrition,
  perServing,
  scale,
  type FoodTable,
  type Nutrition,
} from '../../lib/nutrition'
import { formatNumber, parseNumber } from '../../lib/quantity'
import { recipes } from '../../lib/recipes'
import { EnergyBar, EnergyHeadline } from '../NutritionPanel'
import { Segmented } from '../Segmented'
import { FoodSearch, unitLabel, unitsOf } from './FoodSearch'
import { MealEditor, SaveError } from './MealEditor'
import { Sheet } from './Sheet'
import { field, primary, textButton } from './styles'

interface UnitChoice {
  name: string
  label: string
  start: string
  perUnit: Nutrition
}
interface Choice {
  name: string
  units: UnitChoice[]
}
type Source = 'meals' | 'recipes' | 'foods'
type View =
  { type: 'list' } | { type: 'amount'; choice: Choice } | { type: 'meal'; meal: Meal | null }

interface Props {
  table: FoodTable
  date: string
  slot: Slot
  onClose: () => void
}

export function AddSheet({ table, date, slot, onClose }: Props) {
  const { meals } = useDiary()
  const [view, setView] = useState<View>({ type: 'list' })
  const [source, setSource] = useState<Source>(meals.length > 0 ? 'meals' : 'recipes')
  const back = (): void => setView({ type: 'list' })

  if (view.type === 'meal') {
    return (
      <Sheet title={view.meal ? 'Rediger måltid' : 'Nytt måltid'} onClose={onClose} onBack={back}>
        <MealEditor table={table} meal={view.meal} onDone={back} />
      </Sheet>
    )
  }
  if (view.type === 'amount') {
    return (
      <Sheet title={view.choice.name} onClose={onClose} onBack={back}>
        <AmountForm choice={view.choice} date={date} slot={slot} />
      </Sheet>
    )
  }

  const pick = (name: string, units: UnitChoice[]): void =>
    setView({ type: 'amount', choice: { name, units } })

  return (
    <Sheet title={`Legg til i ${slot.toLowerCase()}`} onClose={onClose}>
      <Segmented
        label="Hent fra"
        value={source}
        onChange={setSource}
        options={[
          { value: 'meals', label: 'Mine måltider' },
          { value: 'recipes', label: 'Kokeboka' },
          { value: 'foods', label: 'Matvarer' },
        ]}
      />
      <div className="mt-4">
        {source === 'meals' && (
          <>
            {meals.length === 0 && (
              <p className="mb-3 text-pretty text-muted">
                Lag måltider du spiser ofte, så kan du føre dem med ett trykk. De vises bare her i
                kostholdsdagboken.
              </p>
            )}
            <ul className="mb-3 divide-y divide-line">
              {meals.map((meal) => {
                const perUnit = scale(itemsNutrition(meal.items, table), 1 / meal.portions)
                return (
                  <li key={meal.id} className="flex items-center gap-4">
                    <PickButton
                      name={meal.name}
                      nutrition={perUnit}
                      unit="porsjon"
                      onClick={() =>
                        pick(meal.name, [
                          { name: 'porsjon', label: 'porsjon', start: '1', perUnit },
                        ])
                      }
                    />
                    <button
                      type="button"
                      aria-label={`Rediger ${meal.name}`}
                      onClick={() => setView({ type: 'meal', meal })}
                      className={`${textButton} shrink-0`}
                    >
                      Rediger
                    </button>
                  </li>
                )
              })}
            </ul>
            <button
              type="button"
              onClick={() => setView({ type: 'meal', meal: null })}
              className={primary}
            >
              Lag nytt måltid
            </button>
          </>
        )}
        {source === 'recipes' && <RecipeList table={table} onPick={pick} />}
        {source === 'foods' && (
          <FoodSearch
            table={table}
            onPick={(food) =>
              pick(
                food.name,
                unitsOf(food).map((unit) => ({
                  name: unit.name,
                  label: unitLabel(unit),
                  start: unit.name === 'g' ? '100' : '1',
                  perUnit: foodNutrition(food, unit.grams),
                })),
              )
            }
          />
        )}
      </div>
    </Sheet>
  )
}

function RecipeList({
  table,
  onPick,
}: {
  table: FoodTable
  onPick: (name: string, units: UnitChoice[]) => void
}) {
  const [query, setQuery] = useState('')
  const hits = filterRecipes(recipes, { ...noFilters, query })
  return (
    <>
      <input
        type="search"
        aria-label="Søk i kokeboka"
        placeholder="Søk i kokeboka"
        autoComplete="off"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        className={field}
      />
      <ul className="mt-1 divide-y divide-line">
        {hits.map((recipe) => {
          const perUnit = perServing(recipe, table)
          const unit = recipe.yield.singular
          return (
            <li key={recipe.id}>
              <PickButton
                name={recipe.title}
                nutrition={perUnit}
                unit={unit}
                onClick={() =>
                  onPick(recipe.title, [{ name: unit, label: unit, start: '1', perUnit }])
                }
              />
            </li>
          )
        })}
      </ul>
      {hits.length === 0 && (
        <p role="status" className="mt-3 text-muted">
          Ingen oppskrifter passer med søket.
        </p>
      )}
    </>
  )
}

interface PickButtonProps {
  name: string
  nutrition: Nutrition
  unit: string
  onClick: () => void
}

function PickButton({ name, nutrition, unit, onClick }: PickButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex min-h-14 w-full min-w-0 cursor-pointer items-center justify-between gap-4 py-2 text-left hover:text-tomato"
    >
      <span className="font-medium">{name}</span>
      <span className="shrink-0 text-sm text-muted tabular-nums">
        {formatNumber(nutrition.values['kcal'] ?? 0, 0)} kcal/{unit}
      </span>
    </button>
  )
}

interface AmountFormProps {
  choice: Choice
  date: string
  slot: Slot
  /** Satt når en eksisterende føring endres. */
  entry?: Entry
}

export function AmountForm({ choice, date, slot, entry }: AmountFormProps) {
  const [index, setIndex] = useState(0)
  const unit = choice.units[index]
  const [text, setText] = useState(unit?.start ?? '1')
  const [chosenSlot, setChosenSlot] = useState<Slot>(slot)
  const [failed, setFailed] = useState(false)
  const amount = parseNumber(text)

  const finish = (saved: boolean, form: HTMLElement): void => {
    if (saved) form.closest('dialog')?.close()
    else setFailed(true)
  }

  return (
    <form
      className="space-y-6"
      onSubmit={(event) => {
        event.preventDefault()
        if (!unit || amount === null) return
        const next: Entry = {
          id: entry?.id ?? crypto.randomUUID(),
          date,
          slot: chosenSlot,
          name: choice.name,
          amount,
          unit: unit.name,
          perUnit: compact(unit.perUnit),
        }
        finish(
          updateDiary((d) => ({ ...d, entries: upsert(d.entries, next) })),
          event.currentTarget,
        )
      }}
    >
      <div className="grid grid-cols-[7rem_1fr] gap-3">
        <label className="font-medium">
          Mengde
          <input
            inputMode="decimal"
            value={text}
            aria-invalid={amount === null}
            onChange={(e) => setText(e.target.value)}
            className={`${field} mt-1 font-normal`}
          />
        </label>
        <label className="font-medium">
          Enhet
          <select
            value={index}
            disabled={choice.units.length < 2}
            onChange={(e) => {
              const next = Number(e.target.value)
              setIndex(next)
              setText(choice.units[next]?.start ?? '1')
            }}
            className={`${field} mt-1 font-normal disabled:opacity-100`}
          >
            {choice.units.map((u, i) => (
              <option key={u.name} value={i}>
                {u.label}
              </option>
            ))}
          </select>
        </label>
        <label className="col-span-2 font-medium">
          Måltid
          <select
            value={chosenSlot}
            onChange={(e) => setChosenSlot(slots.find((s) => s === e.target.value) ?? slot)}
            className={`${field} mt-1 font-normal`}
          >
            {slots.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
      </div>

      {unit && amount !== null ? (
        <section
          aria-label="Næring"
          className="space-y-4 rounded-2xl border border-line bg-panel p-4"
        >
          <EnergyHeadline nutrition={scale(unit.perUnit, amount)} />
          <EnergyBar nutrition={scale(unit.perUnit, amount)} />
        </section>
      ) : (
        <p className="text-tomato">Skriv en mengde større enn 0, for eksempel 1,5.</p>
      )}

      {failed && <SaveError />}
      <div className="flex flex-wrap items-center gap-6">
        <button type="submit" disabled={amount === null} className={primary}>
          {entry ? 'Lagre endring' : 'Legg til'}
        </button>
        {entry && (
          <button
            type="button"
            onClick={(event) =>
              finish(
                updateDiary((d) => ({ ...d, entries: d.entries.filter((e) => e.id !== entry.id) })),
                event.currentTarget,
              )
            }
            className={textButton}
          >
            Fjern fra dagboken
          </button>
        )}
      </div>
    </form>
  )
}
