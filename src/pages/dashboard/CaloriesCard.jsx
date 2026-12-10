import { useState } from 'react'
import CaloriesChart from '../../components/CaloriesChart'
import { Card, CardTitle, selectClass, cx } from '../../components/ui'
import { caloriesOn } from '../../lib/logbook'
import { lastNDays, formatShort, weekday } from '../../lib/dates'
import { kcal } from '../../lib/format'

const RANGES = [
  { days: 7, label: 'Last 7 days' },
  { days: 14, label: 'Last 14 days' },
  { days: 30, label: 'Last 30 days' },
]

function Stat({ label, value, note }) {
  return (
    <div className="rounded-xl bg-mint px-3 py-2.5">
      <small className="block text-xs font-bold text-muted">{label}</small>
      <b className="text-xl font-extrabold leading-tight tabular-nums">{value}</b>
      <span className="block text-xs font-bold text-muted tabular-nums">{note}</span>
    </div>
  )
}

function LegendDot({ className, children }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <i className={cx('inline-block h-3 w-3 rounded-[3px]', className)} />
      {children}
    </span>
  )
}

export default function CaloriesCard({ logs, history, goal, selectedDate, onSelectDate }) {
  const [range, setRange] = useState(7)

  const days = lastNDays(range).map((date) => ({ date, kcal: caloriesOn(logs, history, date) }))
  const previous = days.slice(0, -1)
  const average = previous.reduce((sum, d) => sum + d.kcal, 0) / previous.length
  const overCount = previous.filter((d) => d.kcal > goal).length
  const highest = previous.reduce((a, b) => (b.kcal > a.kcal ? b : a))
  const diff = average - goal

  return (
    <Card>
      <div className="mb-3 flex items-start justify-between gap-3">
        <CardTitle className="mb-0" title="Calories" subtitle="kcal per day, dashed line is your goal" />
        <select
          value={range}
          onChange={(e) => setRange(Number(e.target.value))}
          aria-label="Calorie chart range"
          className={cx(selectClass, 'w-auto flex-none py-2 text-[13px] font-bold')}
        >
          {RANGES.map((r) => (
            <option key={r.days} value={r.days}>
              {r.label}
            </option>
          ))}
        </select>
      </div>

      <CaloriesChart days={days} goal={goal} selectedDate={selectedDate} onSelect={onSelectDate} />

      <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        <Stat label="Average per day" value={`${kcal(average)} kcal`} note={`${kcal(Math.abs(diff))} ${diff <= 0 ? 'under' : 'over'} goal`} />
        <Stat label="Days over goal" value={`${overCount} of ${previous.length}`} note="Before today" />
        <Stat label="Highest day" value={`${kcal(highest.kcal)} kcal`} note={range > 7 ? formatShort(highest.date) : weekday(highest.date)} />
      </div>

      <div className="mt-2.5 flex flex-wrap gap-4 text-xs font-bold text-muted">
        <LegendDot className="bg-[#4a9e78]">Under goal</LegendDot>
        <LegendDot className="bg-danger">Over goal</LegendDot>
        <LegendDot className="border-[1.5px] border-pine-900 bg-[repeating-linear-gradient(45deg,#3f8f5f_0_2px,#e7f3e8_2px_5px)]">
          Selected day
        </LegendDot>
      </div>
    </Card>
  )
}
