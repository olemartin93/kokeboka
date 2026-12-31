import type { Recipe } from '../lib/schema'

export function Home({ recipes }: { recipes: Recipe[] }) {
  const categories = [...new Set(recipes.map((r) => r.category))].sort((a, b) =>
    a.localeCompare(b, 'nb'),
  )

  return (
    <>
      <header className="bg-cover pt-[env(safe-area-inset-top)] text-white">
        <div className="mx-auto flex max-w-3xl items-center gap-5 px-5 py-10 sm:py-14">
          <img
            src={`${import.meta.env.BASE_URL}favicon.svg`}
            alt=""
            className="size-24 shrink-0 sm:size-32"
          />
          <h1 className="font-display text-5xl font-extrabold tracking-tight sm:text-7xl">
            Kokeboka
          </h1>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-5 pt-8 pb-[calc(3rem+env(safe-area-inset-bottom))]">
        {categories.map((category) => (
          <section key={category} className="mb-10">
            <h2 className="mb-3 font-display text-2xl font-bold">{category}</h2>
            <ul className="space-y-3">
              {recipes
                .filter((r) => r.category === category)
                .map((recipe) => (
                  <li key={recipe.id}>
                    <a
                      href={`#/${recipe.id}`}
                      className="block rounded-2xl border border-line bg-panel p-5 transition-colors hover:border-tomato"
                    >
                      <h3 className="font-display text-xl font-bold text-tomato">{recipe.title}</h3>
                      <p className="mt-1 text-pretty text-muted">{recipe.description}</p>
                      {recipe.time && <p className="mt-3 text-sm font-medium">{recipe.time}</p>}
                    </a>
                  </li>
                ))}
            </ul>
          </section>
        ))}
      </main>
    </>
  )
}
