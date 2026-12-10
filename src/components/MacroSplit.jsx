import { macroCalories } from '../lib/nutrition'
import { kcal } from '../lib/format'

// Stacked bar of where the calories come from. `showGrams` swaps percentages for grams.
export default function MacroSplit({ protein, carbs, fat, showGrams = false }) {
  const cal = macroCalories({ protein, carbs, fat })
  const total = cal.protein + cal.carbs + cal.fat || 1
  const pct = (v) => Math.round((v / total) * 100)

  const parts = [
    { key: 'protein', label: 'Protein', color: 'var(--color-pine-700)', grams: protein },
    { key: 'carbs', label: 'Carbs', color: 'var(--color-gold)', grams: carbs },
    { key: 'fat', label: 'Fat', color: 'var(--color-blush-500)', grams: fat },
  ]

  return (
    <>
      <div
        role="img"
        aria-label={`Calories from protein ${pct(cal.protein)}%, carbs ${pct(cal.carbs)}%, fat ${pct(cal.fat)}%`}
        className="mb-2 mt-4 flex h-3 gap-0.5 overflow-hidden rounded-full bg-line"
      >
        {parts.map((p) => (
          <i key={p.key} className="block min-w-1" style={{ flex: cal[p.key], background: p.color }} />
        ))}
      </div>
      <div className="flex flex-wrap gap-x-[18px] gap-y-1.5 text-[13px] font-bold text-muted tabular-nums">
        {parts.map((p) => (
          <span key={p.key} className="inline-flex items-center gap-1.5">
            <u className="inline-block h-2.5 w-2.5 rounded-full" style={{ background: p.color }} />
            {p.label} {showGrams ? `${kcal(p.grams)} g` : `${pct(cal[p.key])}%`}
          </span>
        ))}
      </div>
    </>
  )
}
