import { expect, it } from 'vitest'
import { MAX_SCALE, pan, resting, zoomAt } from './zoom'

const size = { width: 400, height: 800 }

it('holder punktet under fingeren i ro', () => {
  const at = { x: 100, y: -50 }
  const view = zoomAt(resting, at, at, 2, size)
  expect(view).toEqual({ scale: 2, x: -100, y: 50 })
  // Samme bildepunkt ligger fortsatt på samme sted på skjermen.
  expect((at.x - view.x) / view.scale).toBe(100)
})

it('begrenser zoom og nullstiller når man zoomer helt ut', () => {
  const o = { x: 0, y: 0 }
  expect(zoomAt(resting, o, o, 100, size).scale).toBe(MAX_SCALE)
  expect(zoomAt({ scale: 2, x: 80, y: 80 }, o, o, 0.1, size)).toEqual(resting)
})

it('kan ikke dra bildet ut av syne', () => {
  expect(pan({ scale: 2, x: 0, y: 0 }, 9999, -9999, size)).toEqual({ scale: 2, x: 200, y: -400 })
})
