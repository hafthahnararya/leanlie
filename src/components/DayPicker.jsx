import { useEffect, useRef, useState } from 'react'
import Icon from './Icon'
import { cx } from './ui'
import { addDays, daysBetween, formatLong, fromISODate, toISODate, today } from '../lib/dates'

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa']

// Button that shows the selected day and opens a small month calendar.
// Only the last `range` days can be picked, since older days have no detail.
export default function DayPicker({ value, onChange, range = 30 }) {
  const [open, setOpen] = useState(false)
  const [monthOffset, setMonthOffset] = useState(0)
  const ref = useRef(null)

  useEffect(() => {
    if (!open) return
    const close = (e) => !ref.current?.contains(e.target) && setOpen(false)
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('mousedown', close)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', close)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const now = fromISODate(today())
  const first = new Date(now.getFullYear(), now.getMonth() + monthOffset, 1)
  const daysInMonth = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate()
  const oldest = addDays(today(), -(range - 1))
  const oldestOffset = (fromISODate(oldest).getFullYear() - now.getFullYear()) * 12 + fromISODate(oldest).getMonth() - now.getMonth()

  const pick = (iso) => {
    onChange(iso)
    setOpen(false)
    setMonthOffset(0)
  }

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className={cx(
          'inline-flex items-center gap-2.5 rounded-xl border-[1.5px] border-pine-500 py-2.5 pl-4 pr-3.5 text-pine-700 shadow-[0_2px_0_var(--color-pine-200)] transition',
          'hover:border-pine-700 hover:bg-mint hover:shadow-[0_3px_8px_rgba(31,92,63,0.18)] active:translate-y-px active:shadow-none',
          open ? 'border-pine-700 bg-mint' : 'bg-white',
        )}
      >
        <Icon name="calendar" size={18} />
        <b className="text-sm font-extrabold text-ink">{formatLong(value)}</b>
        <Icon name="chevronDown" size={16} className={cx('transition-transform', open && 'rotate-180')} />
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Choose a day"
          className="absolute right-0 top-[calc(100%+8px)] z-40 w-[300px] rounded-[18px] border-[1.5px] border-line bg-white p-3.5 shadow-[0_14px_40px_rgba(21,67,44,0.22)]"
        >
          <div className="mx-0.5 mb-2.5 flex items-center justify-between text-pine-900">
            <b className="font-extrabold">{first.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}</b>
            <span className="flex gap-1.5">
              {[
                ['chevronLeft', -1, 'Previous month', monthOffset <= oldestOffset],
                ['chevronRight', 1, 'Next month', monthOffset >= 0],
              ].map(([icon, step, label, disabled]) => (
                <button
                  key={icon}
                  type="button"
                  aria-label={label}
                  disabled={disabled}
                  onClick={() => setMonthOffset(monthOffset + step)}
                  className="grid h-[30px] w-[30px] place-items-center rounded-full border-[1.5px] border-line text-pine-700 enabled:hover:border-pine-500 enabled:hover:bg-mint disabled:cursor-default disabled:opacity-35"
                >
                  <Icon name={icon} size={16} />
                </button>
              ))}
            </span>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center">
            {WEEKDAYS.map((d) => (
              <span key={d} className="py-1 text-xs font-extrabold text-muted">
                {d}
              </span>
            ))}
            {Array.from({ length: first.getDay() }, (_, i) => (
              <span key={`blank-${i}`} />
            ))}
            {Array.from({ length: daysInMonth }, (_, i) => {
              const iso = toISODate(new Date(first.getFullYear(), first.getMonth(), i + 1))
              const age = daysBetween(iso, today())
              const selectable = age >= 0 && age < range
              const base = 'grid aspect-square place-items-center rounded-full border-[1.5px] border-transparent text-sm'
              if (!selectable) {
                return (
                  <span key={iso} className={cx(base, 'font-semibold text-[#b5c4ba]')}>
                    {i + 1}
                  </span>
                )
              }
              return (
                <button
                  key={iso}
                  type="button"
                  aria-pressed={iso === value}
                  aria-label={formatLong(iso)}
                  onClick={() => pick(iso)}
                  className={cx(
                    base,
                    'font-bold',
                    iso === value ? 'bg-pine-700 text-white' : 'text-pine-900 hover:bg-mint',
                    age === 0 && 'border-blush-500',
                  )}
                >
                  {i + 1}
                </button>
              )
            })}
          </div>

          <div className="mt-2.5 flex items-center justify-between gap-2.5">
            <small className="text-xs font-semibold text-muted">You can look back {range} days</small>
            <button
              type="button"
              onClick={() => pick(today())}
              className="rounded-full bg-blush-100 px-3.5 py-1.5 text-[13px] font-extrabold text-blush-700"
            >
              Today
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
