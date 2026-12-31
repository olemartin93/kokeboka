import { useEffect, useSyncExternalStore } from 'react'
import { Home } from './components/Home'
import { RecipePage } from './components/RecipePage'
import { recipes } from './lib/recipes'

// Hash-adresser fungerer på GitHub Pages uten serveroppsett.
function subscribe(onChange: () => void): () => void {
  window.addEventListener('hashchange', onChange)
  return () => window.removeEventListener('hashchange', onChange)
}

export function App() {
  const hash = useSyncExternalStore(subscribe, () => window.location.hash)
  const recipe = recipes.find((r) => `#/${r.id}` === hash)

  useEffect(() => {
    document.title = recipe ? `${recipe.title} – Kokeboka` : 'Kokeboka'
    window.scrollTo(0, 0)
  }, [recipe])

  return recipe ? <RecipePage key={recipe.id} recipe={recipe} /> : <Home recipes={recipes} />
}
