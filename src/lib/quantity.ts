import type { Ingredient, Unit } from './schema'

export interface Quantity {
  min: number
  max: number
  unit: Unit
}

export function quantityOf(ingredient: Ingredient): Quantity | null {
  if ('amount' in ingredient) {
    return { min: ingredient.amount, max: ingredient.amount, unit: ingredient.unit }
  }
  if ('min' in ingredient) {
    return { min: ingredient.min, max: ingredient.max, unit: ingredient.unit }
  }
  return null
}

/** Hvor mange porsjoner mengden rekker til. Øvre grense brukes, så du aldri trenger mer enn du har. */
export function yieldFromAmount(baseYield: number, quantity: Quantity, available: number): number {
  return (baseYield * available) / quantity.max
}

/** Leser norske tall («3,5»). Gir null for alt som ikke er et positivt tall. */
export function parseNumber(input: string): number | null {
  const normalized = input.trim().replace(',', '.')
  if (!/^(\d+\.?\d*|\.\d+)$/.test(normalized)) return null
  const value = Number(normalized)
  return value > 0 ? value : null
}

export function formatNumber(value: number, decimals: number): string {
  return value.toLocaleString('nb-NO', { maximumFractionDigits: decimals })
}

/** Flere desimaler for små tall, slik at f.eks. 0,25 g gjær ikke blir 0,3 g. */
function formatMetric(value: number): string {
  return formatNumber(value, value < 1 ? 2 : value < 10 ? 1 : 0)
}

const fractions = ['', '¼', '½', '¾'] as const

function formatQuarters(value: number): string {
  const quarters = Math.round(value * 4)
  const whole = Math.floor(quarters / 4)
  const fraction = fractions[quarters % 4] ?? ''
  return whole === 0 ? fraction : `${whole}${fraction}`
}

interface Formatted {
  value: string
  unit: string
}

function formatSpoons(teaspoons: number): Formatted {
  // Fra 4 ss og opp er halve spiseskjeer nøyaktig nok.
  if (teaspoons >= 12)
    return { value: formatQuarters(Math.round((teaspoons / 3) * 2) / 2), unit: 'ss' }

  const rounded = Math.round(teaspoons * 4) / 4
  if (rounded === 0) return { value: 'en', unit: 'klype' }
  if (rounded < 3) return { value: formatQuarters(rounded), unit: 'ts' }

  const halves = Math.round(teaspoons * 2) / 2
  const tablespoons = Math.floor(halves / 3)
  const rest = halves - tablespoons * 3
  return rest === 0
    ? { value: String(tablespoons), unit: 'ss' }
    : { value: `${tablespoons} ss + ${formatQuarters(rest)}`, unit: 'ts' }
}

function formatGrams(grams: number): Formatted {
  return Math.round(grams) >= 1000
    ? { value: formatNumber(grams / 1000, 2), unit: 'kg' }
    : { value: formatMetric(grams), unit: 'g' }
}

function formatDecilitres(dl: number): Formatted {
  return dl >= 9.95
    ? { value: formatNumber(dl / 10, 2), unit: 'l' }
    : { value: formatMetric(dl), unit: 'dl' }
}

function formatAmount(amount: number, unit: Unit): Formatted {
  switch (unit) {
    case 'g':
      return formatGrams(amount)
    case 'kg':
      return formatGrams(amount * 1000)
    case 'ml':
      return amount < 100
        ? { value: formatMetric(amount), unit: 'ml' }
        : formatDecilitres(amount / 100)
    case 'dl':
      return formatDecilitres(amount)
    case 'l':
      return formatDecilitres(amount * 10)
    case 'ts':
      return formatSpoons(amount)
    case 'ss':
      return formatSpoons(amount * 3)
    case 'stk':
    case 'knivsodd':
      return { value: formatQuarters(Math.max(amount, 0.25)), unit }
  }
}

/** Skalerer først og runder av til slutt, så avrundingsfeil ikke forplanter seg. */
export function formatQuantity(quantity: Quantity, factor: number): string {
  const min = formatAmount(quantity.min * factor, quantity.unit)
  const max = formatAmount(quantity.max * factor, quantity.unit)
  const full = (f: Formatted) => `${f.value} ${f.unit}`

  if (full(min) === full(max)) return full(max)
  const simple = !min.value.includes(' ') && !max.value.includes(' ')
  return min.unit === max.unit && simple
    ? `${min.value}–${max.value} ${max.unit}`
    : `${full(min)} – ${full(max)}`
}
