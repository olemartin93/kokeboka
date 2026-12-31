import { describe, expect, it } from 'vitest'
import { formatQuantity, parseNumber, yieldFromAmount, type Quantity } from './quantity'
import { recipes } from './recipes'

const flour: Quantity = { min: 550, max: 600, unit: 'g' }
const water: Quantity = { min: 3.5, max: 3.8, unit: 'dl' }
const yeast: Quantity = { min: 1, max: 2, unit: 'g' }
const oil: Quantity = { min: 1, max: 1, unit: 'ss' }
const honey: Quantity = { min: 1, max: 3, unit: 'ts' }

describe('formatQuantity', () => {
  it.each<[string, Quantity, number, string]>([
    ['original', flour, 1, '550–600 g'],
    ['original', water, 1, '3,5–3,8 dl'],
    ['original', oil, 1, '1 ss'],
    ['original', honey, 1, '1 ts – 1 ss'],
    ['g til kg', flour, 2, '1,1–1,2 kg'],
    ['blandet g og kg', flour, 1.75, '963 g – 1,05 kg'],
    ['små mengder', yeast, 0.25, '0,25–0,5 g'],
    ['under 1 dl', water, 0.25, '0,88–0,95 dl'],
    ['dl til l', water, 3, '1,05–1,14 l'],
    ['ss til ts', oil, 0.25, '¾ ts'],
    ['ss og ts', oil, 1.5, '1 ss + 1½ ts'],
    ['mange ss', oil, 5, '5 ss'],
    ['veldig lite', oil, 0.01, 'en klype'],
    ['like etter avrunding', { min: 100, max: 100.2, unit: 'g' }, 1, '100 g'],
    ['knivsodd', { min: 1, max: 1, unit: 'knivsodd' }, 2, '2 knivsodd'],
    ['stykk', { min: 1, max: 1, unit: 'stk' }, 1.5, '1½ stk'],
    ['ml til dl', { min: 50, max: 50, unit: 'ml' }, 4, '2 dl'],
  ])('%s', (_name, quantity, factor, expected) => {
    expect(formatQuantity(quantity, factor)).toBe(expected)
  })
})

it('regner ut antall fra tilgjengelig mengde uten å overskride den', () => {
  const amount = yieldFromAmount(4, flour, 300)
  expect(amount).toBe(2)
  expect(formatQuantity(flour, amount / 4)).toBe('275–300 g')
})

it('leser norske tall og avviser ugyldige', () => {
  expect(parseNumber(' 3,5 ')).toBe(3.5)
  for (const bad of ['', '0', '-2', 'abc', '1e9', '1,2,3', '.']) expect(parseNumber(bad)).toBeNull()
})

it('alle oppskriftsfiler er gyldige', () => {
  // Importen kaster feil med filnavn hvis en fil ikke følger skjemaet.
  expect(recipes.length).toBeGreaterThan(0)
})
