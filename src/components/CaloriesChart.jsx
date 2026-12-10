import { kcal } from '../lib/format'
import { formatShort, weekday } from '../lib/dates'

const HEIGHT = 260
const MAX = 2400
const HALO = { stroke: '#fff', strokeWidth: 3, strokeLinejoin: 'round', paintOrder: 'stroke' }

// `compact` draws on a narrower canvas so the labels stay readable on a phone.
export default function CaloriesChart({ days, goal, selectedDate, onSelect, compact = false }) {
  const WIDTH = compact ? 360 : 640
  const dense = days.length > 7
  const labelEvery = compact ? (days.length > 14 ? 7 : days.length > 7 ? 3 : 1) : days.length > 14 ? 5 : 1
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
        <line key={v} x1="8" x2={WIDTH - 8} y1={y(v)} y2={y(v)} stroke={v ? '#DCE7DF' : '#B9CDBE'} strokeWidth="1.5" />
      ))}

      {days.map((day, i) => {
        const cx = 20 + slot * (i + 0.5)
        const x = cx - barWidth / 2
        const top = y(day.kcal)
        const over = day.kcal > goal
        const isToday = i === days.length - 1
        const isSelected = day.date === selectedDate
        const showLabel = (days.length - 1 - i) % labelEvery === 0
        const label = isToday ? 'Today' : dense ? formatShort(day.date) : weekday(day.date)

        return (
          <g key={day.date} className="cursor-pointer hover:opacity-85" onClick={() => onSelect?.(day.date)}>
            <rect
              x={x}
              y={top}
              width={barWidth}
              height={base - top}
              rx={dense ? 3 : 6}
              fill={isSelected ? 'url(#selected-hatch)' : over ? '#B8324F' : '#4A9E78'}
              stroke={isSelected ? '#15432C' : 'none'}
              strokeWidth="2"
            />
            {!dense && (
              <text x={cx} y={base + 21} textAnchor="middle" fontSize={compact ? 13 : 16} fontWeight="800" fill={over ? '#8F2447' : '#16301F'}>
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

      {/* Axis labels go on top of the bars, with a white halo so they stay readable. */}
      {[500, 1000, 1500].map((v) => (
        <text key={v} x={WIDTH - 4} y={y(v) - 4} textAnchor="end" fontSize="12" fontWeight="700" fill="#55705F" {...HALO}>
          {kcal(v)}
        </text>
      ))}

      <line x1="8" x2={WIDTH - 8} y1={y(goal)} y2={y(goal)} stroke="#8F2447" strokeWidth="1.5" strokeDasharray="6 5" />
      <text x="8" y={y(goal) - 6} fontSize="13" fontWeight="800" fill="#8F2447" {...HALO}>
        Goal {kcal(goal)}
      </text>
    </svg>
  )
}
