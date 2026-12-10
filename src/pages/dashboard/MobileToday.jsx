import { Link } from 'react-router-dom'
import Icon from '../../components/Icon'
import Mascot from '../../components/Mascot'
import DayPicker from '../../components/DayPicker'
import { Button, cx } from '../../components/ui'
import { addDays, fromISODate, relativeDay, today, weekday } from '../../lib/dates'
import { caloriesOn } from '../../lib/logbook'
import { kcal } from '../../lib/format'

const MACROS = [
  { key: 'protein', label: 'Protein', bar: 'bg-pine-500' },
  { key: 'carbs', label: 'Carbs', bar: 'bg-teal' },
  { key: 'fat', label: 'Fat', bar: 'bg-amber' },
]

function greeting() {
  const hour = new Date().getHours()
  if (hour < 11) return 'Good morning'
  if (hour < 15) return 'Good afternoon'
  if (hour < 19) return 'Good evening'
  return 'Good night'
}

// Half-circle gauge: the arc fills as you eat, and turns red only once you go over.
function Gauge({ eaten, goal }) {
  const left = goal - eaten
  const over = left < 0
  const share = Math.min(1, Math.max(0, eaten / goal))
  const length = Math.PI * 100

  return (
    <div className="relative mx-auto w-full max-w-[280px]">
      <svg viewBox="0 0 240 132" className="w-full" aria-hidden="true">
        <defs>
          <linearGradient id="gauge-fill" x1="0" x2="1">
            <stop offset="0" stopColor="var(--color-pine-500)" />
            <stop offset="1" stopColor="var(--color-pine-700)" />
          </linearGradient>
        </defs>
        <path d="M20 120 A100 100 0 0 1 220 120" fill="none" stroke="var(--color-mint)" strokeWidth="24" strokeLinecap="round" />
        {share > 0 && (
          <path
            d="M20 120 A100 100 0 0 1 220 120"
            fill="none"
            stroke={over ? 'var(--color-danger)' : 'url(#gauge-fill)'}
            strokeWidth="24"
            strokeLinecap="round"
            strokeDasharray={`${length * share} ${length}`}
          />
        )}
      </svg>
      <div className="absolute inset-x-0 bottom-0 text-center">
        <b className={cx('block text-[44px] font-extrabold leading-none tracking-tight tabular-nums', over && 'text-danger')}>
          {kcal(Math.abs(left))}
        </b>
        <span className="text-sm font-bold text-muted">{over ? 'kcal over' : 'kcal left'}</span>
      </div>
    </div>
  )
}

function WeekRow({ logs, history, goal, date, onSelect }) {
  const now = today()
  const offset = (fromISODate(now).getDay() + 6) % 7
  const monday = addDays(now, -offset)
  const days = Array.from({ length: 7 }, (_, i) => addDays(monday, i))
  const onTarget = days.filter((d) => d <= now && caloriesOn(logs, history, d) > 0 && caloriesOn(logs, history, d) <= goal).length

  return (
    <section className="rounded-3xl border border-line bg-white px-4 py-4">
      <div className="mb-3 flex items-end justify-between">
        <div>
          <h2 className="text-[17px] font-extrabold">This week</h2>
          <p className="text-sm font-semibold text-muted">Days within your goal</p>
        </div>
        <p className="text-2xl font-extrabold tabular-nums text-pine-700">
          {onTarget}
          <span className="text-base text-muted"> / 7</span>
        </p>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center">
        {days.map((d) => {
          const eaten = d <= now ? caloriesOn(logs, history, d) : 0
          const state = !eaten ? 'empty' : eaten > goal ? 'over' : 'ok'
          return (
            <button
              key={d}
              type="button"
              onClick={() => d <= now && onSelect(d)}
              disabled={d > now}
              aria-pressed={d === date}
              aria-label={`${weekday(d)}: ${eaten ? `${kcal(eaten)} kcal` : 'nothing logged'}`}
              className="grid justify-items-center gap-1 disabled:opacity-50"
            >
              <span
                className={cx(
                  'grid h-9 w-9 place-items-center rounded-full',
                  state === 'ok' && 'bg-pine-500 text-white',
                  state === 'over' && 'bg-blush-300 text-berry',
                  state === 'empty' && 'bg-paper',
                  d === date && 'ring-[3px] ring-pine-700 ring-offset-2',
                )}
              >
                {state === 'ok' && <Icon name="check" size={16} />}
                {state === 'over' && <b className="text-xs">!</b>}
              </span>
              <span className={cx('text-xs', d === now ? 'font-extrabold text-ink' : 'font-semibold text-muted')}>{weekday(d)}</span>
            </button>
          )
        })}
      </div>
      <div className="mt-4 [&>*]:w-full">
        <DayPicker value={date} onChange={onSelect} />
      </div>
    </section>
  )
}

export default function MobileToday({
  account,
  date,
  onSelectDate,
  eaten,
  totals,
  goals,
  hasDetail,
  weights,
  profile,
  logs,
  history,
  onLog,
}) {
  const name = account?.name?.split(' ')[0] || 'there'
  const latest = weights[weights.length - 1]?.weight
  const toGo = latest && profile.goalWeight ? Math.abs(latest - profile.goalWeight) : null

  return (
    <div className="grid gap-4 md:hidden">
      <div className="flex items-center gap-3">
        <span className="grid h-14 w-14 flex-none place-items-center rounded-full bg-mint">
          <Mascot size={40} />
        </span>
        <div className="min-w-0 flex-1 leading-tight">
          <p className="text-sm font-semibold text-muted">{greeting()},</p>
          <p className="truncate text-2xl font-extrabold">{name} 👋</p>
        </div>
        <Link
          to="/chef"
          data-tour="nav-chef"
          aria-label="Chef AI"
          className="grid h-11 w-11 place-items-center rounded-2xl border border-line bg-white text-pine-700"
        >
          <Icon name="chat" size={20} />
        </Link>
        <Link
          to="/settings"
          data-tour="nav-settings"
          aria-label="Settings and account"
          className="grid h-11 w-11 place-items-center rounded-2xl bg-blush-300 font-extrabold text-pine-900"
        >
          {(account?.name || '?').slice(0, 2).toUpperCase()}
        </Link>
      </div>

      <section data-tour="today" className="rounded-3xl border border-line bg-white px-5 pb-5 pt-4">
        <h2 className="mb-2 text-center text-lg font-extrabold">{relativeDay(date)}’s calories</h2>
        <div className="flex justify-between text-sm font-semibold text-muted tabular-nums">
          <span>
            <Icon name="check" size={14} className="mr-1 inline text-pine-500" />
            <b className="text-ink">{kcal(eaten)}</b> eaten
          </span>
          <span>
            Goal <b className="text-ink">{kcal(goals.kcal)}</b> kcal
          </span>
        </div>

        <Gauge eaten={eaten} goal={goals.kcal} />

        {hasDetail && (
          <div className="mt-5 grid grid-cols-3 gap-3 text-center">
            {MACROS.map(({ key, label, bar }) => (
              <div key={key} className="grid gap-1.5">
                <b className="text-[15px] font-extrabold tabular-nums">
                  {kcal(totals[key])} / {goals[key]} g
                </b>
                <div className="h-2.5 overflow-hidden rounded-full bg-track">
                  <i
                    className={cx('block h-full rounded-full', bar)}
                    style={{
                      width: `${Math.min(100, (totals[key] / goals[key]) * 100)}%`,
                    }}
                  />
                </div>
                <span className="text-[13px] font-semibold text-muted">{label}</span>
              </div>
            ))}
          </div>
        )}

        {toGo !== null && (
          <a href="#body" className="mt-5 flex items-center gap-3 rounded-2xl bg-blush-100 p-3">
            <span className="grid h-12 w-12 flex-none place-items-center rounded-xl bg-white">
              <Mascot size={34} />
            </span>
            <span className="min-w-0 flex-1 leading-tight">
              <span className="block text-[15px] font-extrabold uppercase tracking-wide text-blush-700">
                Road to {profile.goalWeight} kg
              </span>
              <span className="text-sm font-bold text-ink">{toGo.toFixed(1).replace('.0', '')} kg to go</span>
            </span>
            <Icon name="back" size={18} className="rotate-180 text-blush-700" />
          </a>
        )}

        <Button className="mt-4 w-full" data-tour="log-meal" onClick={onLog}>
          <Icon name="plus" size={18} />
          Log meal
        </Button>
      </section>

      <WeekRow logs={logs} history={history} goal={goals.kcal} date={date} onSelect={onSelectDate} />
    </div>
  )
}
