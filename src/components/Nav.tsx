interface Props {
  page: 'recipes' | 'diary'
}

const items = [
  { page: 'recipes', href: '#/', label: 'Oppskrifter' },
  { page: 'diary', href: '#/kostholdsdagbok', label: 'Kostholdsdagbok' },
] as const

const icons = {
  recipes:
    'M12 6.5C10 5 7 4.5 4 5v13.5c3-.5 6 0 8 1.5M12 6.5C14 5 17 4.5 20 5v13.5c-3-.5-6 0-8 1.5M12 6.5V20',
  diary: 'M5 20V11M10 20V5M15 20v-7M20 20V8',
}

/** Sidefelt på store skjermer, linje nederst på mobil. */
export function Nav({ page }: Props) {
  return (
    <nav
      aria-label="Hovedmeny"
      className="fixed inset-x-0 bottom-0 z-10 border-t border-line bg-panel pb-[env(safe-area-inset-bottom)] lg:inset-y-0 lg:right-auto lg:w-60 lg:border-0 lg:bg-cover lg:px-3 lg:py-8 lg:text-white"
    >
      <img
        src={`${import.meta.env.BASE_URL}favicon.svg`}
        alt=""
        className="mb-6 ml-1 hidden size-20 lg:block"
      />
      <ul className="flex lg:flex-col lg:gap-1">
        {items.map((item) => {
          const active = item.page === page
          return (
            <li key={item.page} className="flex-1">
              <a
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={`flex min-h-14 flex-col items-center justify-center gap-0.5 text-sm lg:min-h-12 lg:flex-row lg:justify-start lg:gap-3 lg:rounded-xl lg:px-3 lg:text-base lg:hover:bg-white/12 ${
                  active
                    ? 'font-bold text-tomato lg:bg-white/12 lg:text-gold'
                    : 'font-medium text-muted lg:text-white'
                }`}
              >
                <svg
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                  className="size-6 shrink-0 fill-none stroke-current stroke-2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d={icons[item.page]} />
                </svg>
                {item.label}
              </a>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
