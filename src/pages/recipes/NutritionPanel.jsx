import { useState } from 'react'
import Icon from '../../components/Icon'
import MacroSplit from '../../components/MacroSplit'
import { Button, Card, Field, StepNumber, inputClass } from '../../components/ui'
import { per100g, recipeRawWeight, recipeTotals } from '../../lib/nutrition'
import { kcal, plural } from '../../lib/format'

export default function NutritionPanel({ recipe, onChange, onCook }) {
  const estimate = !recipe.items.length && recipe.estimate
  const totals = estimate
    ? {
        kcal: estimate.kcal * recipe.servings,
        protein: estimate.protein * recipe.servings,
        carbs: estimate.carbs * recipe.servings,
        fat: estimate.fat * recipe.servings,
      }
    : recipeTotals(recipe)
  const [gross, setGross] = useState(recipe.cookedWeight ? String(recipe.cookedWeight + recipe.potWeight) : '')

  const updateGross = (value) => {
    setGross(value)
    onChange({ cookedWeight: Math.max(0, (Number(value) || 0) - recipe.potWeight) })
  }

  const updatePot = (value) => {
    const pot = Math.max(0, Number(value) || 0)
    onChange({ potWeight: pot, cookedWeight: gross === '' ? 0 : Math.max(0, Number(gross) - pot) })
  }

  const ready = recipe.items.length > 0 && recipe.cookedWeight > 0
  let blocker = ''
  if (!recipe.items.length) blocker = 'Add at least one ingredient first.'
  else if (gross === '') blocker = 'Enter the pot + food weight.'
  else if (!recipe.cookedWeight) blocker = 'Pot + food must weigh more than the empty pot.'

  return (
    <Card as="aside" className="lg:sticky lg:top-4">
      <small className="text-xs font-extrabold uppercase tracking-wider text-muted">Per serving</small>
      <div className="mb-0.5 mt-1 text-5xl font-extrabold leading-none text-pine-700 tabular-nums">
        {kcal(totals.kcal / recipe.servings)}
        <span className="text-base font-bold text-muted"> kcal</span>
      </div>
      <p className="text-sm text-muted tabular-nums">
        {estimate ? 'Estimated from your scan' : `${kcal(totals.kcal)} kcal in the whole pot, ${plural(recipe.servings, 'serving')}`}
      </p>

      <MacroSplit protein={totals.protein} carbs={totals.carbs} fat={totals.fat} showGrams />

      <div className="mt-[18px] rounded-[14px] bg-mint p-3.5">
        <h3 className="flex items-center gap-2 font-extrabold">
          <StepNumber>1</StepNumber>Weigh the cooked pot
        </h3>
        <div className="my-2 grid grid-cols-2 gap-3">
          <Field label="Pot + food (g)" htmlFor="pot-gross">
            <input
              id="pot-gross"
              type="number"
              min="0"
              step="10"
              placeholder="e.g. 3000"
              className={inputClass}
              value={gross}
              onChange={(e) => updateGross(e.target.value)}
            />
          </Field>
          <Field label="Empty pot (g)" htmlFor="pot-empty">
            <input
              id="pot-empty"
              type="number"
              min="0"
              step="10"
              className={inputClass}
              value={recipe.potWeight}
              onChange={(e) => updatePot(e.target.value)}
            />
          </Field>
        </div>
        <p className="text-sm text-muted">
          Weigh the pot once and Leanlie remembers it. Food only: <b className="tabular-nums">{kcal(recipe.cookedWeight)} g</b>
        </p>
        {recipe.cookedWeight > 0 && (
          <div className="mt-2.5 flex items-center justify-between border-t border-pine-200 pt-2.5 text-[13px] font-bold text-muted tabular-nums">
            <span>Per 100 g cooked</span>
            <b className="text-[17px] text-pine-900">{kcal(per100g(recipe).kcal)} kcal</b>
          </div>
        )}
      </div>

      {recipe.cookedWeight > 0 && (
        <p className="mt-3 rounded-xl bg-blush-100 px-3 py-2.5 text-sm text-[#7a2f49]">
          Raw ingredients {kcal(recipeRawWeight(recipe))} g became {kcal(recipe.cookedWeight)} g in the pot. Calories come from
          the raw weights, so water gained or lost does not change them.
        </p>
      )}

      <h3 className="mb-2.5 mt-[18px] flex items-center gap-2 font-extrabold">
        <StepNumber>2</StepNumber>Cook it
      </h3>
      <Button className="w-full" disabled={!ready} onClick={onCook}>
        <Icon name="pot" size={18} />
        Create batch
      </Button>
      {blocker && (
        <p className="mt-2 text-center text-[13px] font-bold text-berry" role="status">
          {blocker}
        </p>
      )}
    </Card>
  )
}
