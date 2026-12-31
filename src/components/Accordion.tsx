import type { ReactNode } from 'react'

interface Props {
  title: string
  children: ReactNode
  onOpen?: () => void
}

export function Accordion({ title, children, onOpen }: Props) {
  return (
    <details
      className="group rounded-2xl border border-line bg-panel"
      onToggle={(event) => {
        if (event.currentTarget.open) onOpen?.()
      }}
    >
      <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-4 rounded-2xl px-5 font-display text-xl font-bold [&::-webkit-details-marker]:hidden">
        {title}
        <svg
          viewBox="0 0 24 24"
          aria-hidden="true"
          className="size-6 shrink-0 fill-none stroke-current stroke-2 transition-transform group-open:rotate-180 motion-reduce:transition-none"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </summary>
      <div className="px-5 pt-1 pb-6">{children}</div>
    </details>
  )
}
