import { ProgressBar, cx } from '../../components/ui'
import { kcal } from '../../lib/format'

const MACROS = [
  { key: 'protein', label: 'Protein', tone: 'green', dot: 'bg-pine-500' },
  { key: 'carbs', label: 'Carbs', tone: 'teal', dot: 'bg-teal' },
  { key: 'fat', label: 'Fat', tone: 'amber', dot: 'bg-amber' },
]

export default function MacroTiles({ totals, goals }) {
  return (
    <div className="grid w-full grid-cols-[repeat(auto-fit,minmax(120px,1fr))] gap-2.5">
      {MACROS.map(({ key, label, tone, dot }) => {
        const left = goals[key] - totals[key]
        return (
          <div key={key} className="grid min-w-0 gap-1.5 rounded-[14px] border border-line bg-white px-3.5 py-3">
            <span className="flex items-center gap-2 text-[13px] font-extrabold text-muted">
              <i className={cx('h-2.5 w-2.5 rounded-full', dot)} />
              {label}
            </span>
            <div className="text-2xl font-extrabold leading-tight tabular-nums">
              {kcal(totals[key])}
              <small className="ml-1 text-[13px] font-bold text-muted">/ {goals[key]} g</small>
            </div>
            <ProgressBar value={(totals[key] / goals[key]) * 100} tone={tone} />
            <span className={cx('text-[13px] font-bold tabular-nums', left < 0 ? 'text-berry' : 'text-muted')}>
              {left >= 0 ? `${kcal(left)} g left` : `${kcal(-left)} g over`}
            </span>
          </div>
        )
      })}
    </div>
  )
}
