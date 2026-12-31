import type { Recipe } from './schema'

export interface Filters {
  query: string
  category: string | null
  tags: string[]
}

export const noFilters: Filters = { query: '', category: null, tags: [] }

/** Små bokstaver uten aksenter, så «creme» finner «Crème». */
export function normalize(value: string): string {
  return value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
}

/** Alle ordene i søket må finnes i tittel, beskrivelse, kategori, stikkord eller ingredienser. */
export function filterRecipes(recipes: Recipe[], { query, category, tags }: Filters): Recipe[] {
  const words = normalize(query).split(/\s+/).filter(Boolean)

  return recipes.filter((recipe) => {
    if (category !== null && recipe.category !== category) return false
    if (!tags.every((tag) => recipe.tags?.includes(tag))) return false
    const haystack = normalize(
      [
        recipe.title,
        recipe.description,
        recipe.category,
        ...(recipe.tags ?? []),
        ...recipe.ingredients.map((i) => i.name),
      ].join('\n'),
    )
    return words.every((word) => haystack.includes(word))
  })
}

export function uniqueSorted(values: string[]): string[] {
  return [...new Set(values)].sort((a, b) => a.localeCompare(b, 'nb'))
}
