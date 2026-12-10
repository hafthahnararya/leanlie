import { useCallback, useEffect, useLayoutEffect, useState } from 'react'
import Mascot from './Mascot'

// First-visit walkthrough. Each step highlights the element marked data-tour="<target>"
// by dimming everything around it, and explains it underneath (or above, if there's no room).
// Tap anywhere (or press Enter / →) to go on; Esc or "Skip tutorial" ends it.

export const TOUR_STEPS = [
  { target: 'today', title: 'Your day at a glance', text: 'The ring shows how many calories you have left today. The tiles under it track protein, carbs and fat.' },
  { target: 'log-meal', title: 'Log a meal', text: 'Pick something you cooked, weigh your portion, done. Leanlie works out the calories for you.' },
  { target: 'calories', title: 'Your week', text: 'Each bar is one day. The dashed line is your goal. Tap a bar to open that day.' },
  { target: 'body', title: 'Body progress', text: 'Your weight trend, BMI and body fat over time, next to your goal weight.' },
  { target: 'today-log', title: 'Meal idea and today’s log', text: 'A suggestion that fits the calories you have left, plus everything you’ve logged today. Tap an entry to fix the grams.' },
  { target: 'nav-recipes', title: 'Recipes', text: 'Write a recipe once with its ingredients, and Leanlie calculates the calories per 100 g.' },
  { target: 'nav-batches', title: 'Batches', text: 'Cooked a pot? Weigh the whole thing once. Every portion you log after that is counted by grams.' },
  { target: 'nav-chef', title: 'Chef AI', text: 'Not sure what to cook? Ask Chef AI what fits your calories and what’s in the fridge.' },
  { target: 'nav-discover', title: 'Find recipes', text: 'Browse ideas by cuisine and diet, and save the ones you like.' },
  { target: 'nav-settings', title: 'Settings', text: 'Change your goals, profile and reminders here. You can replay this tutorial from here too.' },
]

const PAD = 8 // space around the highlighted element
const GAP = 14 // between the highlight and the explanation
const TIP_WIDTH = 340

function useTargetRect(target) {
  const [rect, setRect] = useState(null)

  const measure = useCallback(() => {
    const el = document.querySelector(`[data-tour="${target}"]`)
    setRect(el ? el.getBoundingClientRect() : null)
  }, [target])

  useLayoutEffect(() => {
    const el = document.querySelector(`[data-tour="${target}"]`)
    if (!el) return setRect(null)
    // Tall sections line up with the top of the window; smaller ones are centered.
    const tall = el.getBoundingClientRect().height > window.innerHeight * 0.6
    el.scrollIntoView({ block: tall ? 'start' : 'center', behavior: 'instant' })
    measure()
  }, [target, measure])

  useEffect(() => {
    window.addEventListener('resize', measure)
    window.addEventListener('scroll', measure, true)
    return () => {
      window.removeEventListener('resize', measure)
      window.removeEventListener('scroll', measure, true)
    }
  }, [measure])

  return rect
}

export default function Tour({ steps = TOUR_STEPS, onDone }) {
  const [index, setIndex] = useState(0)
  const step = steps[index]
  const rect = useTargetRect(step.target)
  const last = index === steps.length - 1

  const next = useCallback(() => (last ? onDone() : setIndex((i) => i + 1)), [last, onDone])

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onDone()
      else if (e.key === 'Enter' || e.key === 'ArrowRight' || e.key === ' ') {
        e.preventDefault()
        next()
      } else if (e.key === 'ArrowLeft') setIndex((i) => Math.max(0, i - 1))
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [next, onDone])

  // Lock page scrolling while the tour is open.
  useEffect(() => {
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previous
    }
  }, [])

  const vw = window.innerWidth
  const vh = window.innerHeight
  // Clip the highlight to the screen, so a section taller than the window still shows a sensible frame.
  const hole = rect && (() => {
    const top = Math.max(4, rect.top - PAD)
    const left = Math.max(4, rect.left - PAD)
    const bottom = Math.min(vh - 4, rect.bottom + PAD)
    const right = Math.min(vw - 4, rect.right + PAD)
    return { top, left, width: right - left, height: bottom - top }
  })()

  // Where the explanation goes: right of small things on the left edge (the sidebar), else below,
  // else above; if the highlight fills the screen, pinned to the bottom. Centered with no target.
  const TIP_HEIGHT = 190
  const tipWidth = Math.min(TIP_WIDTH, vw - 32)
  let tip
  if (!hole) {
    tip = { top: vh / 2 - 80, left: (vw - tipWidth) / 2 }
  } else {
    const centeredLeft = Math.min(Math.max(16, hole.left + hole.width / 2 - tipWidth / 2), vw - tipWidth - 16)
    const holeBottom = hole.top + hole.height
    const roomRight = vw - (hole.left + hole.width) - GAP - 16
    if (hole.left < vw * 0.3 && hole.width < 320 && roomRight >= tipWidth) {
      tip = { top: Math.min(Math.max(16, hole.top + hole.height / 2 - 70), vh - TIP_HEIGHT), left: hole.left + hole.width + GAP }
    } else if (vh - holeBottom - GAP > TIP_HEIGHT) {
      tip = { top: holeBottom + GAP, left: centeredLeft }
    } else if (hole.top - GAP > TIP_HEIGHT) {
      tip = { bottom: vh - hole.top + GAP, left: centeredLeft }
    } else {
      tip = { bottom: 16, left: centeredLeft }
    }
  }

  return (
    <div
      className="fixed inset-0 z-[80] cursor-pointer select-none"
      role="dialog"
      aria-modal="true"
      aria-label={`Tutorial step ${index + 1} of ${steps.length}: ${step.title}`}
      onClick={next}
    >
      {hole ? (
        <div
          className="absolute rounded-2xl ring-4 ring-white/90 transition-all duration-300 ease-out"
          style={{ ...hole, boxShadow: '0 0 0 9999px rgba(15, 46, 30, 0.74)' }}
        />
      ) : (
        <div className="absolute inset-0 bg-[rgba(15,46,30,0.74)]" />
      )}

      <div className="pointer-events-none absolute top-4 left-1/2 -translate-x-1/2 rounded-full bg-pine-900/90 px-4 py-1.5 text-xs font-bold whitespace-nowrap text-white shadow-lg">
        {index + 1} / {steps.length} · Tap anywhere to continue
      </div>

      <div
        key={index}
        className="absolute flex animate-pop items-start gap-3 rounded-2xl bg-pine-900/95 p-4 text-white shadow-2xl ring-1 ring-white/10"
        style={{ ...tip, width: tipWidth }}
      >
        <div className="min-w-0 flex-1">
          <h2 className="text-lg font-extrabold">{step.title}</h2>
          <p className="mt-1 text-sm leading-relaxed text-[#e3f0e6]">{step.text}</p>
          <div className="mt-3 flex items-center gap-4">
            <span className="rounded-full bg-white px-3 py-1 text-sm font-extrabold text-pine-700">{last ? 'Finish' : 'Next'}</span>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                onDone()
              }}
              className="text-sm font-bold text-[#cfe6d3] underline hover:text-white"
            >
              Skip tutorial
            </button>
          </div>
        </div>
        <span className="grid h-14 w-14 flex-none place-items-center rounded-full bg-mint shadow-lg">
          <Mascot size={38} />
        </span>
      </div>
    </div>
  )
}
