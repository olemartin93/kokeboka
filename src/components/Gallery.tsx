import { useEffect, useRef, useState, type PointerEvent, type WheelEvent } from 'react'
import { pan, resting, zoomAt, type Point, type View } from '../lib/zoom'

export interface GalleryImage {
  src: string
  alt: string
  caption?: string | undefined
}

interface Props {
  images: GalleryImage[]
  index: number
  onIndex: (index: number) => void
  onClose: () => void
}

const SWIPE = 50
const TAP_MOVE = 10
const DOUBLE_TAP_MS = 300

const control =
  'grid size-12 cursor-pointer place-items-center rounded-full bg-black/60 text-2xl leading-none text-white hover:bg-black/85'

export function Gallery({ images, index, onIndex, onClose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  const surface = useRef<HTMLDivElement>(null)
  const [view, setView] = useState<View>(resting)
  const [dragging, setDragging] = useState(false)

  const pointers = useRef(new Map<number, Point>())
  const gesture = useRef({ dx: 0, dy: 0, pinched: false })
  const lastTap = useRef<{ time: number; at: Point } | null>(null)

  useEffect(() => {
    const element = dialog.current
    if (element && !element.open) element.showModal()
  }, [])

  const image = images[index]
  if (!image) return null

  const go = (step: number): void => {
    setView(resting)
    onIndex((index + step + images.length) % images.length)
  }

  const size = () => ({
    width: surface.current?.clientWidth ?? 0,
    height: surface.current?.clientHeight ?? 0,
  })

  /** Posisjon målt fra midten av bildeflaten. */
  const position = (event: { clientX: number; clientY: number }): Point => {
    const box = surface.current?.getBoundingClientRect()
    if (!box) return { x: 0, y: 0 }
    return {
      x: event.clientX - box.left - box.width / 2,
      y: event.clientY - box.top - box.height / 2,
    }
  }

  const toggleZoom = (at: Point): void =>
    setView((v) => (v.scale > 1 ? resting : zoomAt(v, at, at, 2.5, size())))

  const onPointerDown = (event: PointerEvent<HTMLDivElement>): void => {
    if (event.button !== 0) return
    event.currentTarget.setPointerCapture(event.pointerId)
    if (pointers.current.size === 0) gesture.current = { dx: 0, dy: 0, pinched: false }
    pointers.current.set(event.pointerId, position(event))
    if (pointers.current.size > 1) gesture.current.pinched = true
    setDragging(true)
  }

  const onPointerMove = (event: PointerEvent<HTMLDivElement>): void => {
    const before = pointers.current.get(event.pointerId)
    if (!before) return
    const now = position(event)
    const other = [...pointers.current].find(([id]) => id !== event.pointerId)?.[1]
    pointers.current.set(event.pointerId, now)

    if (other) {
      const distance = (p: Point) => Math.max(1, Math.hypot(p.x - other.x, p.y - other.y))
      const middle = (p: Point) => ({ x: (p.x + other.x) / 2, y: (p.y + other.y) / 2 })
      const ratio = distance(now) / distance(before)
      setView((v) => zoomAt(v, middle(before), middle(now), ratio, size()))
      return
    }

    const dx = now.x - before.x
    const dy = now.y - before.y
    const g = gesture.current
    g.dx += dx
    g.dy += dy
    setView((v) => {
      if (v.scale > 1) return pan(v, dx, dy, size())
      return g.pinched || images.length < 2 ? v : { ...v, x: v.x + dx }
    })
  }

  const onPointerEnd = (event: PointerEvent<HTMLDivElement>): void => {
    if (!pointers.current.delete(event.pointerId) || pointers.current.size > 0) return
    setDragging(false)
    const { dx, dy, pinched } = gesture.current
    const cancelled = event.type === 'pointercancel'

    if (!cancelled && !pinched && Math.hypot(dx, dy) < TAP_MOVE) {
      const at = position(event)
      const last = lastTap.current
      const isDouble =
        last !== null &&
        event.timeStamp - last.time < DOUBLE_TAP_MS &&
        Math.hypot(at.x - last.at.x, at.y - last.at.y) < 40
      lastTap.current = isDouble ? null : { time: event.timeStamp, at }
      if (isDouble) return toggleZoom(at)
    }

    if (view.scale > 1) return
    const swiped =
      !cancelled &&
      !pinched &&
      images.length > 1 &&
      Math.abs(dx) > SWIPE &&
      Math.abs(dx) > Math.abs(dy)
    if (swiped) go(dx < 0 ? 1 : -1)
    else setView(resting)
  }

  const onWheel = (event: WheelEvent): void => {
    const at = position(event)
    const ratio = Math.exp(-event.deltaY / 300)
    setView((v) => zoomAt(v, at, at, ratio, size()))
  }

  return (
    <dialog
      ref={dialog}
      aria-label="Bildegalleri"
      onClose={onClose}
      onKeyDown={(event) => {
        if (images.length < 2) return
        if (event.key === 'ArrowRight') go(1)
        if (event.key === 'ArrowLeft') go(-1)
      }}
      className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none overflow-hidden bg-black text-white select-none"
    >
      <div className="flex h-full flex-col">
        <div
          ref={surface}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerEnd}
          onPointerCancel={onPointerEnd}
          onWheel={onWheel}
          className={`min-h-0 flex-1 touch-none overflow-hidden ${view.scale > 1 ? 'cursor-grab active:cursor-grabbing' : 'cursor-zoom-in'}`}
        >
          <img
            key={image.src}
            src={image.src}
            alt={image.alt}
            draggable={false}
            style={{ transform: `translate(${view.x}px, ${view.y}px) scale(${view.scale})` }}
            className={`size-full object-contain ${dragging ? '' : 'transition-transform duration-200 motion-reduce:transition-none'}`}
          />
        </div>

        <div className="flex min-h-20 items-center justify-between gap-4 px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
          {images.length > 1 && (
            <button
              type="button"
              aria-label="Forrige bilde"
              onClick={() => go(-1)}
              className={control}
            >
              ‹
            </button>
          )}
          <p aria-live="polite" className="min-w-0 flex-1 text-center text-pretty">
            {image.caption}
            {images.length > 1 && (
              <span className="block text-sm text-white/70 tabular-nums">
                {index + 1} av {images.length}
              </span>
            )}
          </p>
          {images.length > 1 && (
            <button
              type="button"
              aria-label="Neste bilde"
              onClick={() => go(1)}
              className={control}
            >
              ›
            </button>
          )}
        </div>
      </div>

      <div className="absolute top-[calc(0.75rem+env(safe-area-inset-top))] right-4 flex gap-2">
        <button
          type="button"
          aria-label={view.scale > 1 ? 'Zoom ut' : 'Zoom inn'}
          onClick={() => toggleZoom({ x: 0, y: 0 })}
          className={control}
        >
          {view.scale > 1 ? '−' : '+'}
        </button>
        <button
          type="button"
          aria-label="Lukk"
          autoFocus
          onClick={() => dialog.current?.close()}
          className={control}
        >
          ×
        </button>
      </div>
    </dialog>
  )
}
