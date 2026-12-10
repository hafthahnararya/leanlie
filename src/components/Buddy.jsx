import Mascot from './Mascot'
import { cx } from './ui'

// The mascot with a speech bubble. `mood` adds a little extra around it:
// 'hello' (just bobbing), 'thinking' (question mark), 'happy' (sparkles), 'cheer' (sparkles + bigger).
export default function Buddy({ says, mood = 'hello', size = 96, className }) {
  return (
    <div className={cx('flex flex-col items-center gap-3', className)}>
      {says && (
        // key restarts the pop animation whenever the line changes
        <p
          key={says}
          className="relative max-w-[280px] animate-pop rounded-2xl border border-line bg-white px-4 py-2.5 text-center text-sm font-bold text-ink shadow-sm"
        >
          {says}
          <span className="absolute -bottom-[7px] left-1/2 h-3 w-3 -translate-x-1/2 rotate-45 border-r border-b border-line bg-white" />
        </p>
      )}
      <div className="relative animate-bob">
        <Mascot size={mood === 'cheer' ? size * 1.12 : size} />
        {mood === 'thinking' && (
          <span className="absolute -top-2 -right-5 text-[34px] leading-none font-extrabold text-pine-700">?</span>
        )}
        {(mood === 'happy' || mood === 'cheer') && (
          <svg className="absolute -inset-5" viewBox="0 0 100 100" fill="none" stroke="#e2b13c" strokeWidth="3.5" strokeLinecap="round" aria-hidden="true">
            <path d="M14 26l-7-5M10 42H2M86 26l7-5M90 42h8M20 12l-3-7M80 12l3-7" />
          </svg>
        )}
      </div>
    </div>
  )
}
