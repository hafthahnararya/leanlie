import { useState } from 'react'
import WeightChart from '../../components/WeightChart'
import { Card, CardTitle, selectClass, cx } from '../../components/ui'
import { formatShort } from '../../lib/dates'
import { signed } from '../../lib/format'

const RANGES = [
  { id: 'week', label: 'This week', days: 7, text: 'this week' },
  { id: 'month', label: 'This month', days: 30, text: 'this month' },
  { id: '6w', label: '6 weeks', days: 42, text: 'in 6 weeks' },
  { id: 'all', label: 'Since started', days: Infinity, text: 'since you started' },
]

export default function BodyProgressCard({ weights, profile }) {
  const [rangeId, setRangeId] = useState('6w')
  const range = RANGES.find((r) => r.id === rangeId)

  const points = range.days === Infinity ? weights : weights.slice(-range.days)
  const first = points[0]
  const last = points[points.length - 1]
  const change = last.weight - first.weight
  const perWeek = (change / (points.length - 1)) * 7
  const since = formatShort(first.date)

  const height = profile.heightCm / 100
  const bmi = (p) => p.weight / (height * height)
  const leanMass = (p) => p.weight * (1 - p.bodyFat / 100)

  const tiles = [
    { label: 'BMI', unit: '', from: bmi(first), to: bmi(last) },
    { label: 'Lean mass', unit: 'kg', from: leanMass(first), to: leanMass(last) },
    { label: 'Body fat', unit: '%', from: first.bodyFat, to: last.bodyFat },
  ]

  return (
    <Card>
      <div className="mb-3 flex items-start justify-between gap-3">
        <CardTitle className="mb-0" title="Body progress" subtitle={`Weight and body stats since ${since}`} />
        <select
          value={rangeId}
          onChange={(e) => setRangeId(e.target.value)}
          aria-label="Body progress range"
          className={cx(selectClass, 'w-auto flex-none py-2 text-[13px] font-bold')}
        >
          {RANGES.map((r) => (
            <option key={r.id} value={r.id}>
              {r.label}
            </option>
          ))}
        </select>
      </div>

      <div className="mb-1.5 flex flex-wrap items-baseline gap-2.5">
        <b className="text-[26px] leading-tight tabular-nums">{last.weight.toFixed(1)} kg</b>
        <span className="text-[13px] font-bold text-muted tabular-nums">
          {signed(change)} kg {range.text}
          {points.length >= 8 && ` · ${signed(perWeek)} kg / week`} · {(last.weight - profile.goalWeight).toFixed(1)} kg to
          your {profile.goalWeight} kg goal
        </span>
      </div>

      <WeightChart points={points} useWeekdays={range.id === 'week'} />

      <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        {tiles.map((t) => (
          <div key={t.label} className="rounded-[14px] border-[1.5px] border-line bg-paper px-3 py-2.5">
            <small className="block text-xs font-extrabold text-muted">{t.label}</small>
            <b className="my-0.5 block text-lg tabular-nums">
              {t.to.toFixed(1)}
              {t.unit && ` ${t.unit}`}
            </b>
            <span className="text-xs font-bold text-pine-700 tabular-nums">
              {signed(t.to - t.from)}
              {t.unit && ` ${t.unit}`} since {since}
            </span>
          </div>
        ))}
      </div>
    </Card>
  )
}
