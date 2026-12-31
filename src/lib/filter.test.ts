import { expect, it } from 'vitest'
import { filterRecipes, noFilters, type Filters } from './filter'
import { imageUrl, recipes } from './recipes'
import type { Recipe } from './schema'

function recipe(
  id: string,
  category: string,
  title: string,
  tags: string[],
  ingredient: string,
): Recipe {
  return {
    id,
    category,
    title,
    description: 'Beskrivelse',
    tags,
    yield: { amount: 1, singular: 'porsjon', plural: 'porsjoner' },
    ingredients: [{ name: ingredient }],
    sections: [{ title: 'Del', steps: [{ title: 'Steg', text: 'Tekst' }] }],
  }
}

const all = [
  recipe('a', 'Bakst', 'Pizzadeig', ['Pizza', 'Gjærbakst'], 'tørrgjær'),
  recipe('b', 'Bakst', 'Boller', ['Gjærbakst'], 'kardemomme'),
  recipe('c', 'Dessert', 'Crème brûlée', [], 'fløte'),
]

it.each<[string, Partial<Filters>, string]>([
  ['ingen filtre', {}, 'abc'],
  ['tittel uansett store bokstaver', { query: ' PIZZA ' }, 'a'],
  ['ingrediens', { query: 'fløte' }, 'c'],
  ['aksenter', { query: 'creme brulee' }, 'c'],
  ['alle ord må treffe', { query: 'gjærbakst kardemomme' }, 'b'],
  ['kategori', { category: 'Bakst' }, 'ab'],
  ['alle stikkord må treffe', { tags: ['Pizza', 'Gjærbakst'] }, 'a'],
  ['kombinert uten treff', { query: 'fløte', category: 'Bakst' }, ''],
])('%s', (_name, filters, expected) => {
  const ids = filterRecipes(all, { ...noFilters, ...filters }).map((r) => r.id)
  expect(ids.join('')).toBe(expected)
})

it('alle bilder i oppskriftene finnes', () => {
  for (const r of recipes) {
    const steps = r.sections.flatMap((s) => s.steps.flatMap((step) => step.images ?? []))
    for (const image of [...(r.image ? [r.image] : []), ...steps]) {
      expect(imageUrl(r.id, image.file)).toBeTruthy()
    }
  }
})
