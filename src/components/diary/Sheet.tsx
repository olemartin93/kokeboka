import { useEffect, useRef, type ReactNode } from 'react'

interface Props {
  title: string
  children: ReactNode
  onClose: () => void
  /** Går ett steg tilbake inne i vinduet. */
  onBack?: (() => void) | undefined
}

export function Sheet({ title, children, onClose, onBack }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const element = dialog.current
    if (element && !element.open) element.showModal()
  }, [])

  return (
    <dialog
      ref={dialog}
      aria-label={title}
      onClose={onClose}
      className="m-0 h-dvh max-h-none w-full max-w-none overscroll-contain bg-page text-ink backdrop:bg-black/60 sm:m-auto sm:h-[min(46rem,90dvh)] sm:max-w-xl sm:rounded-3xl"
    >
      <header className="sticky top-0 z-10 flex min-h-16 items-center gap-2 border-b border-line bg-page px-4 pt-[env(safe-area-inset-top)]">
        {onBack && (
          <button
            type="button"
            aria-label="Tilbake"
            onClick={onBack}
            className="-ml-2 grid size-11 cursor-pointer place-items-center text-2xl"
          >
            ←
          </button>
        )}
        <h2 className="min-w-0 flex-1 truncate font-display text-xl font-bold">{title}</h2>
        <button
          type="button"
          onClick={() => dialog.current?.close()}
          className="min-h-11 cursor-pointer px-2 font-medium text-tomato"
        >
          Lukk
        </button>
      </header>
      <div className="px-4 pt-4 pb-[calc(2rem+env(safe-area-inset-bottom))]">{children}</div>
    </dialog>
  )
}
