import { formatShort, weekday } from '../lib/dates'

const H = 190
const LEFT = 46
const RIGHT = 20
const BOTTOM = H - 28
const TOP = 22

// `compact` draws on a narrower canvas so the labels stay readable on a phone.
export default function WeightChart({ points, useWeekdays, compact = false }) {
  const W = compact ? 320 : 440
  const last = points.length - 1
  const dense = points.length > 10
  const weights = points.map((p) => p.weight)
  const lo = Math.floor(Math.min(...weights) - 0.3)
  const hi = Math.ceil(Math.max(...weights) + 0.3)
  const span = hi - lo
  const step = span <= 1 ? 0.5 : span <= 4 ? 1 : 2

  const x = (i) => LEFT + (i * (W - LEFT - RIGHT)) / (last || 1)
  const y = (v) => TOP + ((hi - v) / (hi - lo)) * (BOTTOM - TOP)

  const ticks = []
  for (let v = lo; v <= hi; v += step) ticks.push(v)

  const xy = points.map((p, i) => [x(i), y(p.weight)])
  const line = xy.map((p) => p.join(',')).join(' ')
  const area = `${xy[0][0]},${BOTTOM} ${line} ${xy[last][0]},${BOTTOM}`

  const labelEvery = dense ? Math.ceil(points.length / (compact ? 4 : 6)) : 1
  const labelIndexes = points.map((p, i) => i).filter((i) => i === last || (i % labelEvery === 0 && last - i >= labelEvery))
  const labelFor = (i) => (i === last ? 'Today' : useWeekdays ? weekday(points[i].date) : formatShort(points[i].date))

  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label={`Weight from ${points[0].weight} to ${points[last].weight} kilograms`}>
      {ticks.map((v) => (
        <g key={v}>
          <line x1={LEFT} x2={W - RIGHT} y1={y(v)} y2={y(v)} stroke={v === lo ? '#B9CDBE' : '#DCE7DF'} strokeWidth="1.5" />
          <text x={LEFT - 8} y={y(v) + 4} textAnchor="end" fontSize="11" fontWeight="700" fill="#4B6455">
            {step < 1 ? v.toFixed(1) : v}
          </text>
        </g>
      ))}
      <text x="6" y="14" fontSize="11" fontWeight="800" fill="#4B6455">
        kg
      </text>

      <polygon points={area} fill="#E7F3E8" fillOpacity=".75" />
      <polyline points={line} fill="none" stroke="#3F8F5F" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />

      {xy.map(([px, py], i) => {
        const isLast = i === last
        if (dense && i !== 0 && !isLast) return null
        return (
          <g key={i}>
            <circle cx={px} cy={py} r={isLast ? 6 : 4} fill={isLast ? '#EE8FA8' : '#3F8F5F'} stroke="#fff" strokeWidth="2" />
            <text x={px} y={py - 12} textAnchor="middle" fontSize="11" fontWeight="800" fill={isLast ? '#B23A5F' : '#16301F'}>
              {points[i].weight.toFixed(1)}
            </text>
          </g>
        )
      })}

      {labelIndexes.map((i) => (
        <text
          key={i}
          x={xy[i][0]}
          y={H - 8}
          textAnchor={dense && i === 0 ? 'start' : dense && i === last ? 'end' : 'middle'}
          fontSize="11"
          fontWeight={i === last ? 800 : 600}
          fill="#4B6455"
        >
          {labelFor(i)}
        </text>
      ))}
    </svg>
  )
}
