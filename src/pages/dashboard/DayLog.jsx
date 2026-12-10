import EmptyState from '../../components/EmptyState'
import { Button, IconButton } from '../../components/ui'
import { addUp, mealOf, MEALS } from '../../lib/nutrition'
import { kcal } from '../../lib/format'

export default function DayLog({ entries, goal, canEdit, onLog, onEdit, onRemove }) {
  if (!entries.length) {
    return (
      <EmptyState
        title="Nothing logged yet"
        action={
          <Button size="sm" onClick={onLog}>
            Log meal
          </Button>
        }
      >
        Weigh a portion from one of your batches and it shows up here.
      </EmptyState>
    )
  }

  const total = addUp(entries)
  const left = goal - total.kcal

  return (
    <>
      <div className="md:max-h-[420px] md:overflow-y-auto md:pr-1.5[scrollbar-color:var(--color-pine-300)_transparent] [scrollbar-width:thin]">
        {MEALS.map((meal) => {
          const group = entries.filter((e) => mealOf(e.time) === meal)
          if (!group.length) return null
          return (
            <div key={meal}>
              <div className="mb-0.5 mt-2.5 flex justify-between rounded-lg bg-mint px-2.5 py-1.5 text-[13px] font-extrabold">
                {meal}
                <span className="font-bold text-muted tabular-nums">{kcal(addUp(group).kcal)} kcal</span>
              </div>
              {group.map((entry) => (
                <div key={entry.id} className="flex items-center gap-1 border-b border-line py-[7px] pl-1 pr-0.5">
                  <div className="min-w-0 flex-1">
                    <b className="block text-sm font-extrabold">{entry.name}</b>
                    <small className="text-[13px] font-semibold text-muted tabular-nums">
                      {entry.time} · {kcal(entry.grams)} g
                    </small>
                  </div>
                  <span className="whitespace-nowrap text-sm font-bold tabular-nums">{kcal(entry.kcal)} kcal</span>
                  {canEdit(entry) && <IconButton icon="edit" size={15} onClick={() => onEdit(entry)} aria-label={`Edit ${entry.name}`} />}
                  <IconButton icon="trash" size={15} danger onClick={() => onRemove(entry)} aria-label={`Remove ${entry.name}`} />
                </div>
              ))}
            </div>
          )
        })}
      </div>

      <div className="mt-3 flex items-baseline justify-between gap-2 rounded-xl border border-pine-200 bg-mint px-3.5 py-2.5 font-extrabold">
        <span>
          Total
          <small className="block text-xs font-semibold text-muted tabular-nums">
            {left >= 0 ? `${kcal(left)} kcal left of ${kcal(goal)}` : `${kcal(-left)} kcal over ${kcal(goal)}`}
          </small>
        </span>
        <b className="tabular-nums">{kcal(total.kcal)} kcal</b>
      </div>
    </>
  )
}
