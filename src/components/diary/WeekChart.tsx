import { fromDateKey } from '../../lib/diary'
import { REFERENCE_KCAL } from '../../lib/nutrition'
import { formatNumber } from '../../lib/quantity'

export interface Day {
  date: string
  kcal: number
}

interface Props {
  days: Day[]
  selected: string
  onSelect: (date: string) => void
}

/** Kalorier per dag. Trykk på en dag for å åpne den. */
export function WeekChart({ days, selected, onSelect }: Props) {
  const max = Math.max(REFERENCE_KCAL, ...days.map((d) => d.kcal)) * 1.15
  const height = (kcal: number): string => `${(kcal / max) * 100}%`

  return (
    <div>
      <div className="relative h-44 border-b border-line">
        <div
          style={{ bottom: height(REFERENCE_KCAL) }}
          className="pointer-events-none absolute inset-x-0 z-1 border-t-[1.5px] border-dashed border-muted"
        />
        <div className="flex h-full">
          {days.map((day) => {
            const active = day.date === selected
            const label = fromDateKey(day.date).toLocaleDateString('nb-NO', {
              weekday: 'long',
              day: 'numeric',
              month: 'long',
            })
            return (
              <button
                key={day.date}
                type="button"
                aria-label={`${label}: ${formatNumber(day.kcal, 0)} kcal`}
                aria-current={active ? 'date' : undefined}
                onClick={() => onSelect(day.date)}
                className="group relative flex h-full flex-1 cursor-pointer items-end justify-center rounded-t-lg hover:bg-line/40"
              >
                <span
                  style={{ height: height(day.kcal) }}
                  className="relative w-6 rounded-t bg-bar"
                >
                  <span
                    className={`absolute bottom-full left-1/2 z-2 mb-1 -translate-x-1/2 rounded bg-panel px-1 text-sm font-bold whitespace-nowrap tabular-nums group-hover:block group-focus-visible:block ${
                      active && day.kcal > 0 ? '' : 'hidden'
                    }`}
                  >
                    {formatNumber(day.kcal, 0)}
                  </span>
                </span>
              </button>
            )
          })}
        </div>
      </div>
      <div aria-hidden="true" className="mt-1 flex">
        {days.map((day) => (
          <span
            key={day.date}
            className={`flex-1 text-center text-sm ${day.date === selected ? 'font-bold' : 'text-muted'}`}
          >
            {fromDateKey(day.date)
              .toLocaleDateString('nb-NO', { weekday: 'short' })
              .replace('.', '')}
          </span>
        ))}
      </div>
      <p className="mt-3 flex items-center gap-2 text-sm text-muted">
        <span aria-hidden="true" className="w-6 border-t-[1.5px] border-dashed border-muted" />
        Referanseinntak, {formatNumber(REFERENCE_KCAL, 0)} kcal
      </p>
    </div>
  )
}
