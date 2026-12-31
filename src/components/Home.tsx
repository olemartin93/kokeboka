import { filterRecipes, noFilters, uniqueSorted, type Filters } from '../lib/filter'
import { imageUrl } from '../lib/recipes'
import type { Recipe } from '../lib/schema'

interface Props {
  recipes: Recipe[]
  filters: Filters
  onFilter: (filters: Filters) => void
  onOpen: () => void
}

export function Home({ recipes, filters, onFilter, onOpen }: Props) {
  const { query, category, tags } = filters
  const categories = uniqueSorted(recipes.map((r) => r.category))
  const availableTags = uniqueSorted(
    recipes
      .filter((r) => category === null || r.category === category)
      .flatMap((r) => r.tags ?? []),
  )
  const matches = filterRecipes(recipes, filters)
  const filtering = query.trim() !== '' || category !== null || tags.length > 0

  // Stikkordene hører til kategorien, så de nullstilles når den byttes.
  const chooseCategory = (next: string | null): void =>
    onFilter({ ...filters, category: next, tags: [] })
  const toggleTag = (tag: string): void =>
    onFilter({
      ...filters,
      tags: tags.includes(tag) ? tags.filter((t) => t !== tag) : [...tags, tag],
    })

  return (
    <>
      <header className="bg-cover pt-[env(safe-area-inset-top)] text-white">
        <div className="mx-auto max-w-5xl px-5 pt-6 pb-7 sm:pt-10">
          <div className="flex items-center gap-4">
            <img
              src={`${import.meta.env.BASE_URL}favicon.svg`}
              alt=""
              className="size-20 shrink-0 sm:size-28 lg:hidden"
            />
            <h1 className="font-display text-5xl font-extrabold tracking-tight sm:text-7xl">
              Kokeboka
            </h1>
          </div>
          <input
            type="search"
            aria-label="Søk i oppskrifter"
            placeholder="Søk etter rett eller ingrediens"
            autoComplete="off"
            enterKeyHint="search"
            value={query}
            onChange={(e) => onFilter({ ...filters, query: e.target.value })}
            onKeyDown={(e) => {
              // Lukker tastaturet på mobil, så treffene blir synlige.
              if (e.key === 'Enter') e.currentTarget.blur()
            }}
            className="mt-5 h-13 w-full rounded-2xl bg-panel px-4 text-lg text-ink placeholder:text-muted"
          />
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-5 pt-5 pb-[calc(3rem+env(safe-area-inset-bottom))]">
        <ChipRow label="Kategori">
          <Chip selected={category === null} onClick={() => chooseCategory(null)}>
            Alle
          </Chip>
          {categories.map((name) => (
            <Chip key={name} selected={category === name} onClick={() => chooseCategory(name)}>
              {name}
            </Chip>
          ))}
        </ChipRow>
        {availableTags.length > 0 && (
          <ChipRow label="Stikkord">
            {availableTags.map((tag) => (
              <Chip key={tag} selected={tags.includes(tag)} onClick={() => toggleTag(tag)}>
                {tag}
              </Chip>
            ))}
          </ChipRow>
        )}

        <div className="mt-3 flex min-h-11 items-center justify-between gap-4">
          <p role="status" className="text-muted">
            {matches.length === 0
              ? 'Ingen oppskrifter passer med søket.'
              : `${matches.length} ${matches.length === 1 ? 'oppskrift' : 'oppskrifter'}`}
          </p>
          {filtering && (
            <button
              type="button"
              onClick={() => onFilter(noFilters)}
              className="min-h-11 shrink-0 cursor-pointer font-medium text-tomato underline underline-offset-4"
            >
              Nullstill
            </button>
          )}
        </div>

        {uniqueSorted(matches.map((r) => r.category)).map((name) => (
          <section key={name} className="mt-4 mb-10">
            <h2 className="mb-3 font-display text-2xl font-bold">{name}</h2>
            <ul className="grid gap-3 md:grid-cols-2">
              {matches
                .filter((r) => r.category === name)
                .map((recipe) => (
                  <li key={recipe.id}>
                    <RecipeCard recipe={recipe} onOpen={onOpen} />
                  </li>
                ))}
            </ul>
          </section>
        ))}
      </main>
    </>
  )
}

function RecipeCard({ recipe, onOpen }: { recipe: Recipe; onOpen: () => void }) {
  return (
    <a
      href={`#/${recipe.id}`}
      onClick={onOpen}
      className="flex h-full overflow-hidden rounded-2xl border border-line bg-panel transition-colors hover:border-tomato"
    >
      {recipe.image && (
        <img
          src={imageUrl(recipe.id, recipe.image.file)}
          alt=""
          loading="lazy"
          className="min-h-36 w-32 shrink-0 bg-line object-cover sm:w-40"
        />
      )}
      <div className="min-w-0 p-4">
        <h3 className="font-display text-xl leading-tight font-bold text-tomato">{recipe.title}</h3>
        <p className="mt-1 line-clamp-2 text-muted">{recipe.description}</p>
        {recipe.time && <p className="mt-2 text-sm font-medium">{recipe.time}</p>}
      </div>
    </a>
  )
}

function ChipRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div
      role="group"
      aria-label={label}
      className="-mx-5 flex scrollbar-none gap-2 overflow-x-auto px-5 py-1.5 md:flex-wrap"
    >
      {children}
    </div>
  )
}

interface ChipProps {
  selected: boolean
  onClick: () => void
  children: React.ReactNode
}

function Chip({ selected, onClick, children }: ChipProps) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={`min-h-11 shrink-0 cursor-pointer rounded-full border px-4 font-medium ${
        selected
          ? 'border-gold bg-gold text-cover'
          : 'border-line bg-panel text-ink hover:border-muted'
      }`}
    >
      {children}
    </button>
  )
}
