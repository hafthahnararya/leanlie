import { kcal } from '../lib/format'
import { formatShort, weekday } from '../lib/dates'

const WIDTH = 640
const HEIGHT = 260
const MAX = 2400

// days: [{ date, kcal }], oldest first. The last one is today.
export default function CaloriesChart({ days, goal, selectedDate, onSelect }) {
  const dense = days.length > 7
  const labelEvery = days.length > 14 ? 5 : 1
  const base = HEIGHT - (dense ? 30 : 48)
  const slot = (WIDTH - 40) / days.length
  const barWidth = Math.min(50, slot * 0.64)
  const y = (v) => base - (Math.min(v, MAX) / MAX) * (base - 20)

  return (
    <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} width="100%" role="img" aria-label={`Calories for the last ${days.length} days against a goal of ${kcal(goal)}`}>
      <defs>
        <pattern id="selected-hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="7" height="7" fill="#E7F3E8" />
          <line x1="0" y1="0" x2="0" y2="7" stroke="#3F8F5F" strokeWidth="3" />
        </pattern>
      </defs>

      {[0, 500, 1000, 1500].map((v) => (
        <g key={v}>
          <line x1="8" x2={WIDTH - 8} y1={y(v)} y2={y(v)} stroke={v ? '#DCE7DF' : '#B9CDBE'} strokeWidth="1.5" />
          {v > 0 && (
            <text x={WIDTH - 4} y={y(v) - 4} textAnchor="end" fontSize="12" fontWeight="700" fill="#55705F">
              {kcal(v)}
            </text>
          )}
        </g>
      ))}

      {days.map((day, i) => {
        const cx = 20 + slot * (i + 0.5)
        const x = cx - barWidth / 2
        const top = y(day.kcal)
        const over = day.kcal > goal
        const isToday = i === days.length - 1
        const isSelected = day.date === selectedDate
        const r = Math.max(0, Math.min(dense ? 4 : 8, (base - top) / 2, barWidth / 2))
        const showLabel = (days.length - 1 - i) % labelEvery === 0
        const label = isToday ? 'Today' : dense ? formatShort(day.date) : weekday(day.date)

        return (
          <g key={day.date} className="cursor-pointer hover:opacity-85" onClick={() => onSelect?.(day.date)}>
            <path
              d={`M${x} ${base}V${top + r}Q${x} ${top} ${x + r} ${top}H${x + barWidth - r}Q${x + barWidth} ${top} ${x + barWidth} ${top + r}V${base}Z`}
              fill={isSelected ? 'url(#selected-hatch)' : over ? '#B8324F' : '#4A9E78'}
              stroke={isSelected ? '#15432C' : 'none'}
              strokeWidth="2"
            />
            {!dense && (
              <text x={cx} y={base + 21} textAnchor="middle" fontSize="16" fontWeight="800" fill={over ? '#8F2447' : '#16301F'}>
                {kcal(day.kcal)}
              </text>
            )}
            {showLabel && (
              <text
                x={cx}
                y={dense ? base + 20 : base + 40}
                textAnchor="middle"
                fontSize={dense ? 12 : 14}
                fontWeight={isSelected || isToday ? 800 : 600}
                fill="#4B6455"
              >
                {label}
              </text>
            )}
            <title>{`${label}: ${kcal(day.kcal)} kcal`}</title>
          </g>
        )
      })}

      <line x1="8" x2={WIDTH - 8} y1={y(goal)} y2={y(goal)} stroke="#8F2447" strokeWidth="1.5" strokeDasharray="6 5" />
      <text x="8" y={y(goal) - 6} fontSize="13" fontWeight="800" fill="#8F2447">
        Goal {kcal(goal)}
      </text>
    </svg>
  )
}
