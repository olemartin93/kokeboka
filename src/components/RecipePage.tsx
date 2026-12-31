import { formatQuantity, quantityOf } from '../lib/quantity'
import type { Recipe, RecipeImage } from '../lib/schema'
import { useOverlay } from '../lib/useOverlay'
import { imageUrl } from '../lib/recipes'
import { useSavedYield } from '../lib/useSavedYield'
import { Gallery } from './Gallery'
import { RecipeNutrition } from './RecipeNutrition'
import { Scaler } from './Scaler'

export function RecipePage({ recipe }: { recipe: Recipe }) {
  const [amount, setAmount] = useSavedYield(recipe.id, recipe.yield.amount)
  const factor = amount / recipe.yield.amount

  const gallery = useOverlay<number>()
  const images = [
    ...(recipe.image ? [recipe.image] : []),
    ...recipe.sections.flatMap((s) => s.steps.flatMap((step) => step.images ?? [])),
  ]
  const openImage = (image: RecipeImage): void => gallery.open(images.indexOf(image))

  return (
    <div className="mx-auto max-w-5xl px-5 pt-[env(safe-area-inset-top)] pb-[calc(3rem+env(safe-area-inset-bottom))]">
      <nav className="py-3">
        <a href="#/" className="inline-flex min-h-11 items-center gap-2 font-medium text-tomato">
          <span aria-hidden="true">←</span> Alle oppskrifter
        </a>
      </nav>

      <main>
        <header
          className={
            recipe.image
              ? 'mb-8 grid items-center gap-6 md:mb-12 md:grid-cols-2 md:gap-14'
              : 'mb-7 max-w-2xl'
          }
        >
          {recipe.image && (
            <ImageButton
              recipeId={recipe.id}
              image={recipe.image}
              onOpen={openImage}
              className="-mx-5 aspect-8/7 md:order-last md:mx-0 md:rounded-3xl"
            />
          )}
          <div>
            <h1 className="font-display text-4xl font-extrabold tracking-tight text-balance sm:text-6xl">
              {recipe.title}
            </h1>
            <p className="mt-3 text-lg text-pretty text-muted">{recipe.description}</p>
            {recipe.time && <p className="mt-3 font-medium">{recipe.time}</p>}
          </div>
        </header>

        <div className="grid gap-10 md:grid-cols-[minmax(0,22rem)_minmax(0,1fr)] md:gap-14">
          <div>
            <Scaler recipe={recipe} value={amount} onChange={setAmount} />

            <h2 className="mt-8 font-display text-2xl font-bold">Ingredienser</h2>
            <ul className="mt-2 divide-y divide-line">
              {recipe.ingredients.map((ingredient) => {
                const quantity = quantityOf(ingredient)
                return (
                  <li key={ingredient.name} className="py-3">
                    {quantity && (
                      <span className="block text-lg font-bold tabular-nums">
                        {formatQuantity(quantity, factor)}
                      </span>
                    )}
                    <span>{ingredient.name}</span>
                    {ingredient.note && (
                      <span className="block text-sm text-muted">{ingredient.note}</span>
                    )}
                  </li>
                )
              })}
            </ul>
          </div>

          <div className="space-y-10">
            {recipe.sections.map((section) => (
              <section key={section.title}>
                <h2 className="font-display text-2xl font-bold">{section.title}</h2>
                <ol className="mt-4 space-y-6">
                  {section.steps.map((step, index) => (
                    <li key={step.title} className="flex gap-4">
                      <span
                        aria-hidden="true"
                        className="w-7 shrink-0 font-display text-3xl leading-7 font-extrabold text-tomato tabular-nums"
                      >
                        {index + 1}
                      </span>
                      <div>
                        <h3 className="text-lg leading-7 font-bold">{step.title}</h3>
                        <p className="mt-1 max-w-prose text-lg text-pretty">{step.text}</p>
                        {step.images && (
                          <div className="mt-4 grid grid-cols-2 gap-3">
                            {step.images.map((image) => (
                              <figure key={image.file}>
                                <ImageButton
                                  recipeId={recipe.id}
                                  image={image}
                                  onOpen={openImage}
                                  className="aspect-square w-full rounded-2xl"
                                />
                                {image.caption && (
                                  <figcaption className="mt-2 text-sm text-pretty text-muted">
                                    {image.caption}
                                  </figcaption>
                                )}
                              </figure>
                            ))}
                          </div>
                        )}
                      </div>
                    </li>
                  ))}
                </ol>
              </section>
            ))}
            {recipe.source && (
              <p className="text-muted">
                Kilde:{' '}
                <a
                  href={recipe.source.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-11 items-center font-medium text-tomato underline underline-offset-4"
                >
                  {recipe.source.name}
                </a>
              </p>
            )}
          </div>
        </div>

        <div className="mt-12">
          <RecipeNutrition recipe={recipe} amount={amount} />
        </div>
      </main>

      {gallery.value !== null && (
        <Gallery
          images={images.map((image) => ({
            src: imageUrl(recipe.id, image.file),
            alt: image.alt,
            caption: image.caption,
          }))}
          index={gallery.value}
          onIndex={gallery.setValue}
          onClose={gallery.close}
        />
      )}
    </div>
  )
}

interface ImageButtonProps {
  recipeId: string
  image: RecipeImage
  onOpen: (image: RecipeImage) => void
  className: string
}

function ImageButton({ recipeId, image, onOpen, className }: ImageButtonProps) {
  return (
    <button
      type="button"
      aria-label={`Vis større: ${image.alt}`}
      onClick={() => onOpen(image)}
      className={`block cursor-zoom-in overflow-hidden bg-line ${className}`}
    >
      <img src={imageUrl(recipeId, image.file)} alt="" className="size-full object-cover" />
    </button>
  )
}
