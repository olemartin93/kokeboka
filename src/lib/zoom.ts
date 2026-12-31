export interface Point {
  x: number
  y: number
}
export interface View extends Point {
  scale: number
}
interface Size {
  width: number
  height: number
}

export const MAX_SCALE = 5
export const resting: View = { scale: 1, x: 0, y: 0 }

const clamp = (value: number, limit: number): number => Math.min(limit, Math.max(-limit, value))

/** Holder bildet innenfor flaten, så det ikke kan dras helt ut av syne. */
function bounded({ scale, x, y }: View, { width, height }: Size): View {
  if (scale <= 1) return resting
  return {
    scale,
    x: clamp(x, (width * (scale - 1)) / 2),
    y: clamp(y, (height * (scale - 1)) / 2),
  }
}

/** Zoomer slik at det som var under `from` havner under `to`. Punktene måles fra midten. */
export function zoomAt(view: View, from: Point, to: Point, ratio: number, size: Size): View {
  const scale = Math.min(MAX_SCALE, Math.max(1, view.scale * ratio))
  const applied = scale / view.scale
  return bounded(
    { scale, x: to.x - (from.x - view.x) * applied, y: to.y - (from.y - view.y) * applied },
    size,
  )
}

export function pan(view: View, dx: number, dy: number, size: Size): View {
  return bounded({ ...view, x: view.x + dx, y: view.y + dy }, size)
}
