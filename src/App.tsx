import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react'
import { DiaryPage } from './components/diary/DiaryPage'
import { Home } from './components/Home'
import { Nav } from './components/Nav'
import { RecipePage } from './components/RecipePage'
import { noFilters } from './lib/filter'
import { recipes } from './lib/recipes'

// Hash-adresser fungerer på GitHub Pages uten serveroppsett.
function subscribe(onChange: () => void): () => void {
  window.addEventListener('hashchange', onChange)
  return () => window.removeEventListener('hashchange', onChange)
}

export function App() {
  const hash = useSyncExternalStore(subscribe, () => window.location.hash)
  const diary = hash === '#/kostholdsdagbok'
  const recipe = recipes.find((r) => `#/${r.id}` === hash)
  // Ligger her, så søk og plassering i listen er bevart når man går tilbake fra en oppskrift.
  const [filters, setFilters] = useState(noFilters)
  const listScroll = useRef(0)

  useEffect(() => {
    const page = recipe?.title ?? (diary ? 'Kostholdsdagbok' : null)
    document.title = page ? `${page} – Kokeboka` : 'Kokeboka'
  }, [recipe, diary])

  useLayoutEffect(() => {
    window.scrollTo(0, recipe || diary ? 0 : listScroll.current)
  }, [recipe, diary])

  return (
    <>
      <Nav page={diary ? 'diary' : 'recipes'} />
      <div className="pb-[calc(4rem+env(safe-area-inset-bottom))] lg:pb-0 lg:pl-60">
        {diary ? (
          <DiaryPage />
        ) : recipe ? (
          <RecipePage key={recipe.id} recipe={recipe} />
        ) : (
          <Home
            recipes={recipes}
            filters={filters}
            onFilter={setFilters}
            onOpen={() => {
              listScroll.current = window.scrollY
            }}
          />
        )}
      </div>
    </>
  )
}
