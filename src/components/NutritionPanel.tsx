import {
  energyShares,
  nutrients,
  REFERENCE_KCAL,
  type EnergyShare,
  type NutrientGroup,
  type Nutrition,
  type Part,
} from '../lib/nutrition'
import { formatNumber } from '../lib/quantity'

const shareColor: Record<EnergyShare['key'], string> = {
  carbs: 'bg-viz-1',
  fat: 'bg-viz-2',
  protein: 'bg-viz-3',
  alcohol: 'bg-viz-4',
}

const amount = (value: number): string => formatNumber(value, value >= 100 ? 0 : value >= 1 ? 1 : 2)
const percent = (share: number): string =>
  share > 0 && share < 0.005 ? '<1 %' : `${formatNumber(share * 100, 0)} %`

export function EnergyHeadline({ nutrition }: { nutrition: Nutrition }) {
  const kcal = nutrition.values['kcal'] ?? 0
  return (
    <p>
      <span className="font-display text-5xl leading-none font-extrabold">
        {formatNumber(kcal, 0)}
      </span>{' '}
      <span className="text-lg font-medium">kcal</span>
      <span className="mt-1 block text-muted">
        {formatNumber(kcal * 4.184, 0)} kJ, {percent(kcal / REFERENCE_KCAL)} av referanseinntaket på{' '}
        {formatNumber(REFERENCE_KCAL, 0)} kcal
      </span>
    </p>
  )
}

export function EnergyBar({ nutrition }: { nutrition: Nutrition }) {
  const shares = energyShares(nutrition)
  return (
    <div>
      <div aria-hidden="true" className="flex h-5 gap-0.5 overflow-hidden rounded bg-line/50">
        {shares
          .filter((s) => s.share > 0)
          .map((s) => (
            <div
              key={s.key}
              style={{ width: `${s.share * 100}%` }}
              className={`h-full ${shareColor[s.key]}`}
            />
          ))}
      </div>
      <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-sm sm:gap-x-6 sm:text-base">
        {shares.map((s) => (
          <li key={s.key} className="flex items-start gap-2">
            <span
              aria-hidden="true"
              className={`mt-1 size-3 shrink-0 sm:mt-1.5 rounded-sm ${shareColor[s.key]}`}
            />
            <span>
              {s.name}
              <span className="block tabular-nums">
                <strong>{percent(s.share)}</strong>{' '}
                <span className="text-muted">{amount(s.grams)} g</span>
              </span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}

function Bar({ share }: { share: number }) {
  return (
    <span aria-hidden="true" className="mt-1.5 block h-2 overflow-hidden rounded-r bg-line">
      <span
        style={{ width: `${Math.min(100, share * 100)}%` }}
        className="block h-full rounded-r bg-bar"
      />
    </span>
  )
}

function NutrientRows({ nutrition, group }: { nutrition: Nutrition; group: NutrientGroup }) {
  return (
    <ul className="gap-x-10 sm:columns-2">
      {nutrients
        .filter((n) => n.group === group)
        .map((n) => {
          const value = nutrition.values[n.key] ?? 0
          return (
            <li key={n.key} className={`break-inside-avoid pb-3 ${n.sub ? 'pl-4' : ''}`}>
              <span className="flex items-baseline justify-between gap-3">
                <span className={n.sub ? 'text-muted' : 'font-medium'}>
                  {n.name}
                  {nutrition.missing.includes(n.key) && (
                    <abbr title="Mangler data for noen matvarer" className="no-underline">
                      *
                    </abbr>
                  )}
                </span>
                <span className="shrink-0 tabular-nums">
                  <span className="text-muted">
                    {amount(value)} {n.unit}
                  </span>
                  {n.reference !== undefined && (
                    <strong className="ml-3 inline-block min-w-12 text-right">
                      {percent(value / n.reference)}
                    </strong>
                  )}
                </span>
              </span>
              {n.reference !== undefined && <Bar share={value / n.reference} />}
            </li>
          )
        })}
    </ul>
  )
}

const MAX_PARTS = 6

function Contributions({ parts }: { parts: Part[] }) {
  const kcal = (part: Part): number => part.nutrition.values['kcal'] ?? 0
  const total = parts.reduce((n, part) => n + kcal(part), 0)
  const sorted = parts.filter((p) => kcal(p) > 0).sort((a, b) => kcal(b) - kcal(a))
  const shown = sorted.length > MAX_PARTS ? sorted.slice(0, MAX_PARTS - 1) : sorted
  const rest = sorted.slice(shown.length).reduce((n, part) => n + kcal(part), 0)
  const rows = [
    ...shown.map((part) => ({ name: part.name, kcal: kcal(part) })),
    ...(rest > 0 ? [{ name: 'Annet', kcal: rest }] : []),
  ]
  return (
    <ul className="space-y-3">
      {rows.map((row, index) => (
        <li key={index}>
          <span className="flex items-baseline justify-between gap-3">
            <span className="font-medium">{row.name}</span>
            <span className="shrink-0 tabular-nums">
              <span className="text-muted">{formatNumber(row.kcal, 0)} kcal</span>
              <strong className="ml-3 inline-block min-w-12 text-right">
                {percent(row.kcal / total)}
              </strong>
            </span>
          </span>
          <Bar share={row.kcal / total} />
        </li>
      ))}
    </ul>
  )
}

interface PanelProps {
  nutrition: Nutrition
  parts: Part[]
  year: number
  note?: string | undefined
}

const heading = 'mb-3 text-lg font-bold'

/** Hele næringsoversikten. Brukes både i oppskrifter og i kostholdsdagboken. */
export function NutritionPanel({ nutrition, parts, year, note }: PanelProps) {
  return (
    <div className="space-y-8">
      <EnergyHeadline nutrition={nutrition} />
      {note && <p className="-mt-4 text-pretty">{note}</p>}
      <section>
        <h3 className={heading}>Fordeling av energien</h3>
        <EnergyBar nutrition={nutrition} />
      </section>
      <section>
        <h3 className={heading}>Hvor kaloriene kommer fra</h3>
        <Contributions parts={parts} />
      </section>
      <section>
        <h3 className={heading}>Næringsstoffer</h3>
        <NutrientRows nutrition={nutrition} group="macro" />
      </section>
      <section>
        <h3 className={heading}>Vitaminer</h3>
        <NutrientRows nutrition={nutrition} group="vitamin" />
      </section>
      <section>
        <h3 className={heading}>Mineraler</h3>
        <NutrientRows nutrition={nutrition} group="mineral" />
      </section>
      <p className="text-sm text-pretty text-muted">
        Prosent viser andel av daglig referanseinntak for en gjennomsnittlig voksen. For mettet
        fett, sukker og salt er det en øvre grense, ikke et mål. Verdiene er beregnet fra rå
        ingredienser, så noe vitaminer kan gå tapt i tilberedningen.
        {nutrition.missing.length > 0 &&
          ' * Noen matvarer mangler data, så det virkelige tallet kan være høyere.'}{' '}
        Kilde:{' '}
        <a href="https://www.matvaretabellen.no" className="underline underline-offset-2">
          Matvaretabellen {year}
        </a>
        . Mattilsynet. Et utvalg av dataene er brukt og regnet om.
      </p>
    </div>
  )
}
