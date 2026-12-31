import { recipeSchema, type Recipe } from './schema'

const files = import.meta.glob<unknown>('/oppskrifter/*/*.json', {
  eager: true,
  import: 'default',
})

export const recipes: Recipe[] = Object.entries(files)
  .map(([path, data]) => {
    const id = path.replace('/oppskrifter/', '').replace('.json', '')
    const folder = id.split('/')[0] ?? ''
    const result = recipeSchema.safeParse(data)
    if (!result.success) {
      throw new Error(`Ugyldig oppskrift ${path}: ${JSON.stringify(result.error.issues)}`)
    }
    return { ...result.data, id, category: folder.charAt(0).toUpperCase() + folder.slice(1) }
  })
  .sort((a, b) => a.title.localeCompare(b.title, 'nb'))
