import { useState } from 'react'
import {
  addDays,
  entryNutrition,
  fromDateKey,
  itemsNutrition,
  slots,
  toDateKey,
  useDiary,
  type Entry,
  type Meal,
  type Slot,
} from '../../lib/diary'
import { useFoods } from '../../lib/foods'
import { energyShares, scale, sum } from '../../lib/nutrition'
import { formatNumber } from '../../lib/quantity'
import { useOverlay } from '../../lib/useOverlay'
import { Accordion } from '../Accordion'
import { EnergyBar, EnergyHeadline, NutritionPanel } from '../NutritionPanel'
import { AddSheet, AmountForm } from './AddSheet'
import { MealEditor } from './MealEditor'
import { Sheet } from './Sheet'
import { textButton } from './styles'
import { WeekChart } from './WeekChart'

type Overlay =
  | { type: 'add'; slot: Slot }
  | { type: 'entry'; entry: Entry }
  | { type: 'meal'; meal: Meal | null }

const heading = 'font-display text-2xl font-bold'
const card = 'rounded-2xl border border-line bg-panel p-5'

export function DiaryPage() {
  const table = useFoods()
  const { entries, meals } = useDiary()
  const today = toDateKey(new Date())
  const [date, setDate] = useState(today)
  const overlay = useOverlay<Overlay>()

  const ofDay = (day: string) => entries.filter((e) => e.date === day)
  const kcalOf = (list: Entry[]) => sum(list.map(entryNutrition)).values['kcal'] ?? 0

  const dayEntries = ofDay(date)
  const total = sum(dayEntries.map(entryNutrition))

  const week = Array.from({ length: 7 }, (_, i) => addDays(date, i - 6))
  const days = week.map((day) => ({ date: day, kcal: kcalOf(ofDay(day)) }))
  const logged = week.map(ofDay).filter((list) => list.length > 0)
  const average = scale(sum(logged.flat().map(entryNutrition)), 1 / Math.max(1, logged.length))

  const dayName =
    date === today
      ? 'I dag'
      : date === addDays(today, -1)
        ? 'I går'
        : fromDateKey(date).toLocaleDateString('nb-NO', { weekday: 'long' })

  return (
    <>
      <header className="bg-cover pt-[env(safe-area-inset-top)] text-white">
        <div className="mx-auto max-w-3xl px-5 pt-7 pb-5">
          <h1 className="font-display text-4xl font-extrabold tracking-tight sm:text-5xl">
            Kostholdsdagbok
          </h1>
          <div className="mt-5 flex items-center justify-between gap-2">
            <DayButton label="Forrige dag" onClick={() => setDate(addDays(date, -1))}>
              ‹
            </DayButton>
            <label className="relative flex min-h-12 cursor-pointer flex-col items-center justify-center rounded-lg px-4 text-center has-focus-visible:outline-2 has-focus-visible:outline-gold">
              <span className="text-lg font-bold text-gold first-letter:uppercase">{dayName}</span>
              <span className="text-sm">
                {fromDateKey(date).toLocaleDateString('nb-NO', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                })}
              </span>
              <input
                type="date"
                aria-label="Velg dato"
                value={date}
                onChange={(e) => {
                  if (e.target.value) setDate(e.target.value)
                }}
                onClick={(e) => e.currentTarget.showPicker?.()}
                className="absolute inset-0 size-full cursor-pointer opacity-0"
              />
            </label>
            <DayButton label="Neste dag" onClick={() => setDate(addDays(date, 1))}>
              ›
            </DayButton>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl space-y-8 px-5 py-6">
        <section aria-label="Dagen samlet" className={`${card} space-y-5`}>
          <EnergyHeadline nutrition={total} />
          {dayEntries.length > 0 && <EnergyBar nutrition={total} />}
        </section>

        <section aria-label="Måltider" className="space-y-6">
          {slots.map((slot) => {
            const list = dayEntries.filter((e) => e.slot === slot)
            return (
              <section key={slot}>
                <div className="flex min-h-11 items-center justify-between gap-3 border-b border-line">
                  <h2 className="font-display text-xl font-bold">{slot}</h2>
                  <div className="flex items-center gap-4">
                    {list.length > 0 && (
                      <span className="text-muted tabular-nums">
                        {formatNumber(kcalOf(list), 0)} kcal
                      </span>
                    )}
                    <button
                      type="button"
                      aria-label={`Legg til i ${slot.toLowerCase()}`}
                      onClick={() => overlay.open({ type: 'add', slot })}
                      className={textButton}
                    >
                      Legg til
                    </button>
                  </div>
                </div>
                <ul className="divide-y divide-line">
                  {list.map((entry) => (
                    <li key={entry.id}>
                      <button
                        type="button"
                        onClick={() => overlay.open({ type: 'entry', entry })}
                        className="flex min-h-14 w-full cursor-pointer items-center justify-between gap-4 py-2 text-left hover:text-tomato"
                      >
                        <span>
                          {entry.name}
                          <span className="block text-sm text-muted">
                            {formatNumber(entry.amount, 2)} {entry.unit}
                          </span>
                        </span>
                        <span className="shrink-0 tabular-nums">
                          {formatNumber(entryNutrition(entry).values['kcal'] ?? 0, 0)} kcal
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            )
          })}
        </section>

        {dayEntries.length > 0 && typeof table === 'object' && (
          <Accordion title="Næringsinnhold for dagen">
            <NutritionPanel
              nutrition={total}
              parts={dayEntries.map((e) => ({ name: e.name, nutrition: entryNutrition(e) }))}
              year={table.year}
            />
          </Accordion>
        )}

        <section className={card}>
          <h2 className={heading}>Siste 7 dager</h2>
          <p className="mt-1 text-muted not-last:mb-5">
            {logged.length === 0
              ? 'Før et måltid, så vises utviklingen her.'
              : `Snitt ${formatNumber(average.values['kcal'] ?? 0, 0)} kcal per dag over ${logged.length} ${
                  logged.length === 1 ? 'dag' : 'dager'
                } med føringer. ${energyShares(average)
                  .map((s) => `${s.name} ${formatNumber(s.share * 100, 0)} %`)
                  .join(', ')}.`}
          </p>
          {logged.length > 0 && <WeekChart days={days} selected={date} onSelect={setDate} />}
        </section>

        <section>
          <div className="flex min-h-11 items-center justify-between gap-3 border-b border-line">
            <h2 className={heading}>Mine måltider</h2>
            <button
              type="button"
              onClick={() => overlay.open({ type: 'meal', meal: null })}
              className={textButton}
            >
              Lag nytt
            </button>
          </div>
          {meals.length === 0 ? (
            <p className="mt-3 text-pretty text-muted">
              Lag måltider du spiser ofte, så kan du føre dem raskt. De vises bare i
              kostholdsdagboken, ikke blant oppskriftene.
            </p>
          ) : (
            <ul className="divide-y divide-line">
              {meals.map((meal) => (
                <li key={meal.id}>
                  <button
                    type="button"
                    onClick={() => overlay.open({ type: 'meal', meal })}
                    className="flex min-h-14 w-full cursor-pointer items-center justify-between gap-4 py-2 text-left hover:text-tomato"
                  >
                    <span className="font-medium">{meal.name}</span>
                    {typeof table === 'object' && (
                      <span className="shrink-0 text-sm text-muted tabular-nums">
                        {formatNumber(
                          (itemsNutrition(meal.items, table).values['kcal'] ?? 0) / meal.portions,
                          0,
                        )}{' '}
                        kcal/porsjon
                      </span>
                    )}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        <p className="text-sm text-pretty text-muted">
          Dagboken lagres bare på denne enheten. Den forsvinner hvis du sletter appen eller
          nettleserdataene.
        </p>
      </main>

      {overlay.value &&
        (overlay.value.type === 'entry' ? (
          <Sheet title={overlay.value.entry.name} onClose={overlay.close}>
            <EditEntry entry={overlay.value.entry} />
          </Sheet>
        ) : typeof table !== 'object' ? (
          <Sheet title="Matvarer" onClose={overlay.close}>
            <p role="status">
              {table === 'loading'
                ? 'Henter matvarer …'
                : 'Fikk ikke hentet matvarene. Sjekk nettet og last siden på nytt.'}
            </p>
          </Sheet>
        ) : overlay.value.type === 'add' ? (
          <AddSheet table={table} date={date} slot={overlay.value.slot} onClose={overlay.close} />
        ) : (
          <Sheet
            title={overlay.value.meal ? 'Rediger måltid' : 'Nytt måltid'}
            onClose={overlay.close}
          >
            <MealEditor table={table} meal={overlay.value.meal} onDone={overlay.close} />
          </Sheet>
        ))}
    </>
  )
}

function EditEntry({ entry }: { entry: Entry }) {
  const start = String(entry.amount).replace('.', ',')
  return (
    <AmountForm
      choice={{
        name: entry.name,
        units: [{ name: entry.unit, label: entry.unit, start, perUnit: entry.perUnit }],
      }}
      date={entry.date}
      slot={entry.slot}
      entry={entry}
    />
  )
}

interface DayButtonProps {
  label: string
  onClick: () => void
  children: string
}

function DayButton({ label, onClick, children }: DayButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="grid size-12 shrink-0 cursor-pointer place-items-center rounded-full bg-white/12 text-2xl leading-none hover:bg-white/22"
    >
      {children}
    </button>
  )
}
