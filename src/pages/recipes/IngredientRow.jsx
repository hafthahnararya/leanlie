import { IconButton, inputClass, selectClass, cx } from '../../components/ui'
import { findIngredient } from '../../data/ingredients'
import { itemNutrition, rawGrams } from '../../lib/nutrition'
import { kcal } from '../../lib/format'

export default function IngredientRow({ item, recipeKcal, onChange, onRemove }) {
  const ingredient = findIngredient(item.ingredientId)
  const itemKcal = itemNutrition(item).kcal
  const share = recipeKcal ? Math.min(100, (itemKcal / recipeKcal) * 100) : 0
  const showRaw = item.state === 'cooked' && ingredient.cookedYield !== 1

  return (
    <div className="grid grid-cols-[1fr_1fr_40px] items-center gap-3 rounded-[14px] border-[1.5px] border-line bg-white px-3 py-2.5 transition-colors focus-within:border-pine-300 focus-within:bg-paper hover:border-pine-300 hover:bg-paper md:grid-cols-[minmax(0,1fr)_112px_96px_70px_40px]">
      <div className="col-span-full md:col-span-1">
        <b className="mb-1.5 block font-extrabold">{ingredient.name}</b>
        {showRaw && <span className="-mt-0.5 mb-1.5 block text-[13px] font-bold text-muted tabular-nums">≈ {kcal(rawGrams(item))} g raw</span>}
        <div className="h-1.5 overflow-hidden rounded-full bg-track">
          <i className="block h-full rounded-full bg-pine-500 transition-[width]" style={{ width: `${share}%` }} />
        </div>
      </div>

      <label className="relative block">
        <input
          type="number"
          min="0"
          step="5"
          value={item.grams}
          onChange={(e) => onChange({ grams: Math.max(0, Number(e.target.value) || 0) })}
          aria-label={`Grams of ${ingredient.name}`}
          className={cx(inputClass, 'pr-7 text-right text-base font-extrabold')}
        />
        <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[13px] font-bold text-muted">g</span>
      </label>

      <select value={item.state} onChange={(e) => onChange({ state: e.target.value })} aria-label="Raw or cooked" className={selectClass}>
        <option value="raw">Raw</option>
        <option value="cooked">Cooked</option>
      </select>

      <div className="text-right tabular-nums">
        <b className="block text-[17px] font-extrabold leading-tight">{kcal(itemKcal)}</b>
        <span className="text-[13px] text-muted">kcal</span>
      </div>

      <IconButton icon="trash" danger onClick={onRemove} aria-label={`Remove ${ingredient.name}`} />
    </div>
  )
}
