import Icon from '../../components/Icon'
import { Button, CardTitle } from '../../components/ui'
import DishImage from '../../components/DishImage'
import { portionNutrition } from '../../lib/nutrition'
import { kcal, roundTo } from '../../lib/format'

// Suggest the dish you log most often, at your usual portion, if it still fits today.
export function pickIdea(logs, batches, kcalLeft) {
  if (kcalLeft < 250) return null

  const counts = {}
  const grams = {}
  logs.forEach((l) => {
    if (!l.batchId) return
    counts[l.batchId] = (counts[l.batchId] || 0) + 1
    grams[l.batchId] = (grams[l.batchId] || 0) + l.grams
  })

  const batch = batches
    .filter((b) => b.remainingGrams >= 50 && counts[b.id])
    .sort((a, b) => counts[b.id] - counts[a.id] || b.remainingGrams - a.remainingGrams)[0]
  if (!batch) return null

  const budget = Math.min(750, kcalLeft * 0.75)
  const usual = roundTo(grams[batch.id] / counts[batch.id], 10)
  const fitsBudget = Math.floor(budget / batch.per100.kcal * 10) * 10
  const portion = Math.min(usual, batch.remainingGrams, fitsBudget)
  if (portion < 50) return null

  return { batch, grams: portion, timesLogged: counts[batch.id], ...portionNutrition(batch.per100, portion) }
}

const BOX = 'rounded-[14px] border border-[#f3c4d1] bg-blush-100 px-4 py-3.5'

export default function MealIdea({ meal, idea, kcalLeft, onLog }) {
  if (!idea) {
    return (
      <div className={BOX}>
        <CardTitle title={`${meal} idea`} subtitle="Nothing to suggest right now" />
        <p className="text-sm text-muted">
          You are close to your goal today, or none of your usual dishes has enough left. Plan a new cook with Chef AI.
        </p>
      </div>
    )
  }

  return (
    <div className={BOX}>
      <h2 className="mb-3 text-[17px] font-extrabold">
        {meal} idea
        <small className="mt-0.5 block text-sm font-semibold text-[#7a2f49]">
          Your most logged dish. Fits your {kcal(kcalLeft)} kcal left
        </small>
      </h2>
      <div className="mb-2 flex items-center gap-2.5 rounded-xl bg-white px-2.5 py-2">
        <DishImage src={idea.batch.photo || idea.batch.image} name={idea.batch.name} className="h-9 w-9 flex-none rounded-[10px] object-cover" />
        <div className="min-w-0 flex-1">
          <b className="block text-sm font-extrabold">{idea.batch.name}</b>
          <span className="text-xs font-bold text-muted tabular-nums">
            {kcal(idea.grams)} g · logged {idea.timesLogged}×
          </span>
        </div>
        <em className="text-sm font-extrabold not-italic tabular-nums">{kcal(idea.kcal)} kcal</em>
      </div>
      <p className="mb-3.5 mt-0.5 text-[13px] font-bold text-[#7a2f49] tabular-nums">
        {kcal(idea.protein)} g protein · {kcal(kcalLeft - idea.kcal)} kcal left after
      </p>
      <div className="grid gap-2">
        <Button onClick={onLog}>
          <Icon name="check" size={16} />
          Log this meal
        </Button>
        <Button variant="ghost" to="/chef" className="bg-white">
          Ask Chef AI
        </Button>
      </div>
    </div>
  )
}
