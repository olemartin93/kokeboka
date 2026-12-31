import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react'
import { Home } from './components/Home'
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
  const recipe = recipes.find((r) => `#/${r.id}` === hash)
  // Ligger her, så søk og plassering i listen er bevart når man går tilbake fra en oppskrift.
  const [filters, setFilters] = useState(noFilters)
  const listScroll = useRef(0)

  useEffect(() => {
    document.title = recipe ? `${recipe.title} – Kokeboka` : 'Kokeboka'
  }, [recipe])

  useLayoutEffect(() => {
    window.scrollTo(0, recipe ? 0 : listScroll.current)
  }, [recipe])

  return recipe ? (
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
  )
}
