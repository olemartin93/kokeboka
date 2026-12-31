import { useState } from 'react'
import { useFoods } from '../lib/foods'
import { recipeParts, scale, sum } from '../lib/nutrition'
import { formatNumber } from '../lib/quantity'
import type { Recipe } from '../lib/schema'
import { Accordion } from './Accordion'
import { NutritionPanel } from './NutritionPanel'
import { Segmented } from './Segmented'

export function RecipeNutrition({ recipe, amount }: { recipe: Recipe; amount: number }) {
  const [opened, setOpened] = useState(false)
  const [whole, setWhole] = useState(false)
  const table = useFoods(opened)
  const base = recipe.yield.amount
  const factor = (whole ? amount : 1) / base

  return (
    <Accordion title="Næringsinnhold" onOpen={() => setOpened(true)}>
      {table === 'loading' ? (
        <p role="status">Henter næringsinnhold …</p>
      ) : table === 'error' ? (
        <p role="alert">Fikk ikke hentet næringsinnholdet. Sjekk nettet og last siden på nytt.</p>
      ) : (
        <>
          <Segmented
            label="Vis næringsinnhold for"
            value={whole ? 'whole' : 'one'}
            onChange={(value) => setWhole(value === 'whole')}
            options={[
              { value: 'one', label: `Per ${recipe.yield.singular}` },
              {
                value: 'whole',
                label: `Alt (${formatNumber(amount, 1)} ${amount === 1 ? recipe.yield.singular : recipe.yield.plural})`,
              },
            ]}
          />
          <div className="mt-6">
            <NutritionPanel
              nutrition={scale(sum(recipeParts(recipe, table).map((p) => p.nutrition)), factor)}
              parts={recipeParts(recipe, table).map((p) => ({
                name: p.name.charAt(0).toUpperCase() + p.name.slice(1),
                nutrition: scale(p.nutrition, factor),
              }))}
              year={table.year}
              note={recipe.nutritionNote}
            />
          </div>
        </>
      )}
    </Accordion>
  )
}
