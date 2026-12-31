import { recipeSchema, type Recipe } from './schema'

const files = import.meta.glob<unknown>('/oppskrifter/*/*/oppskrift.json', {
  eager: true,
  import: 'default',
})
const images = import.meta.glob<string>('/oppskrifter/*/*/*.{webp,jpg,jpeg,png}', {
  eager: true,
  query: '?url',
  import: 'default',
})

export function imageUrl(recipeId: string, file: string): string {
  const url = images[`/oppskrifter/${recipeId}/${file}`]
  if (!url) throw new Error(`Fant ikke bildet ${file} i oppskrifter/${recipeId}`)
  return url
}

export const recipes: Recipe[] = Object.entries(files)
  .map(([path, data]) => {
    const id = path.replace('/oppskrifter/', '').replace('/oppskrift.json', '')
    const folder = id.split('/')[0] ?? ''
    const result = recipeSchema.safeParse(data)
    if (!result.success) {
      throw new Error(`Ugyldig oppskrift ${path}: ${JSON.stringify(result.error.issues)}`)
    }
    return { ...result.data, id, category: folder.charAt(0).toUpperCase() + folder.slice(1) }
  })
  .sort((a, b) => a.title.localeCompare(b.title, 'nb'))
