import * as z from 'zod/mini'

export const units = ['g', 'kg', 'ml', 'dl', 'l', 'ts', 'ss', 'stk', 'knivsodd'] as const

const positive = z.number().check(z.positive())
const text = z.string().check(z.minLength(1))
const imageSchema = z.strictObject({
  /** Filnavn i samme mappe som oppskriften. */
  file: text,
  alt: text,
  caption: z.optional(text),
})
const ingredientBase = {
  name: text,
  /** Kort navn til kalkulatoren, f.eks. «mel». */
  shortName: z.optional(text),
  note: z.optional(text),
}

const measured = {
  ...ingredientBase,
  unit: z.enum(units),
  /** ID i Matvaretabellen, brukes til næringsinnhold. */
  food: text,
  /** Trengs bare når Matvaretabellen mangler enheten eller har en unøyaktig vekt. */
  gramsPerUnit: z.optional(positive),
}

const ingredientSchema = z.union([
  // Fast mengde
  z.strictObject({ ...measured, amount: positive }),
  // Fra–til
  z
    .strictObject({ ...measured, min: positive, max: positive })
    .check(z.refine((i) => i.min < i.max, 'min må være mindre enn max')),
  // Uten mengde, f.eks. «salt etter smak»
  z.strictObject(ingredientBase),
])

export const recipeSchema = z.strictObject({
  title: text,
  description: text,
  time: z.optional(text),
  /** Brukes til filtrering på forsiden. */
  tags: z.optional(z.array(text)),
  image: z.optional(imageSchema),
  /** Forbehold som vises ved næringsinnholdet. */
  nutritionNote: z.optional(text),
  source: z.optional(z.strictObject({ name: text, url: z.url({ protocol: /^https$/ }) })),
  yield: z.strictObject({ amount: positive, singular: text, plural: text }),
  ingredients: z.array(ingredientSchema).check(z.minLength(1)),
  sections: z
    .array(
      z.strictObject({
        title: text,
        steps: z
          .array(z.strictObject({ title: text, text, images: z.optional(z.array(imageSchema)) }))
          .check(z.minLength(1)),
      }),
    )
    .check(z.minLength(1)),
})

export type Unit = (typeof units)[number]
export type Ingredient = z.infer<typeof ingredientSchema>
export type RecipeImage = z.infer<typeof imageSchema>
export type RecipeData = z.infer<typeof recipeSchema>
export interface Recipe extends RecipeData {
  /** «kategori/mappenavn», brukes i adressen. */
  id: string
  category: string
}
