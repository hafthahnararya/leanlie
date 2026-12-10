import { kcal } from '../lib/format'

const RADIUS = 62
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

export default function CalorieRing({ eaten, goal }) {
  const left = goal - eaten
  const over = left < 0
  const filled = over ? 1 : Math.min(1, eaten / goal)

  return (
    <div>
      <div className="relative h-40 w-40">
        <svg width="160" height="160" viewBox="0 0 150 150" className="-rotate-90" aria-hidden="true">
          <circle cx="75" cy="75" r={RADIUS} fill="none" stroke="var(--color-pine-200)" strokeWidth="14" />
          <circle
            cx="75"
            cy="75"
            r={RADIUS}
            fill="none"
            stroke={over ? 'var(--color-danger)' : 'var(--color-pine-500)'}
            strokeWidth="14"
            strokeLinecap="round"
            strokeDasharray={`${CIRCUMFERENCE * filled} ${CIRCUMFERENCE}`}
          />
        </svg>
        <div className="absolute inset-0 grid place-content-center text-center">
          <b className="text-[38px] font-extrabold leading-none tracking-tight tabular-nums">{kcal(Math.abs(left))}</b>
          <span className="mt-1 text-[13px] font-bold text-muted">{over ? 'kcal over' : 'kcal left'}</span>
        </div>
      </div>
      <p className="mt-2 text-center text-[13px] font-bold text-muted tabular-nums">
        {kcal(eaten)} eaten of {kcal(goal)}
      </p>
    </div>
  )
}
