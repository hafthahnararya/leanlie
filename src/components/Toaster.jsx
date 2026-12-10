import { useEffect, useRef, useState } from 'react'
import { cx } from './ui'

// Any page can call toast('Saved') without props or context.
// The message travels as a window event and the Toaster in the layout shows it.
const EVENT = 'leanlie:toast'

export function toast(message, action) {
  window.dispatchEvent(new CustomEvent(EVENT, { detail: { message, action } }))
}

export default function Toaster() {
  const [current, setCurrent] = useState(null)
  const timer = useRef()

  useEffect(() => {
    const onToast = (e) => {
      setCurrent(e.detail)
      clearTimeout(timer.current)
      timer.current = setTimeout(() => setCurrent(null), e.detail.action ? 6000 : 2800)
    }
    window.addEventListener(EVENT, onToast)
    return () => {
      window.removeEventListener(EVENT, onToast)
      clearTimeout(timer.current)
    }
  }, [])

  const runAction = () => {
    current.action.onClick()
    setCurrent(null)
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className={cx(
        'fixed bottom-7 left-1/2 z-[100] max-w-[calc(100vw-32px)] -translate-x-1/2 rounded-[14px] bg-pine-900 px-[18px] py-3 text-center font-bold text-white transition-all duration-300 motion-reduce:transition-none',
        current ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-5 opacity-0',
      )}
    >
      {current?.message}
      {current?.action && (
        <button type="button" className="ml-2.5 p-1 font-extrabold text-blush-300 underline" onClick={runAction}>
          {current.action.label}
        </button>
      )}
    </div>
  )
}
