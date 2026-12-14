import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import Mascot from './Mascot'
import { cx } from './ui'

const STEPS = [
  { target: 'today', title: 'Your day at a glance', text: 'The ring shows how many calories you have left today. The tiles under it track protein, carbs and fat.' },
  { target: 'log-meal', title: 'Log a meal', text: 'Pick something you cooked, weigh your portion, done. Leanlie works out the calories for you.' },
  { target: 'scan', title: 'Scan your food', text: 'Ate something you didn’t cook? Take a photo on your phone, or upload one on a computer, and Leanlie guesses the dish and its calories.' },
  { target: 'calories', title: 'Your week', text: 'Each bar is one day. The dashed line is your goal. Tap a bar to open that day.' },
  { target: 'body', title: 'Body progress', text: 'Your weight trend, BMI and body fat over time, next to your goal weight.' },
  { target: 'today-log', title: 'Meal idea and today’s log', text: 'A suggestion that fits the calories you have left, plus everything you’ve logged today.' },
  { path: '/discover', target: 'discover-card', title: 'Find recipes', text: 'Browse dishes with their calories. Tap Save to copy one into your recipes.' },
  { path: '/recipes', target: 'recipe-nutrition', title: 'Recipes', text: 'Add ingredients and Leanlie works out the calories per serving and per 100 g. Weigh the cooked pot to make it a batch.' },
  { path: '/batches', target: 'batch', title: 'Batches', text: 'Every pot you cooked and how much is left. Log a portion by weight from its card.' },
  { path: '/chef', target: 'chef-ask', title: 'Chef AI', text: 'Not sure what to cook? Ask here. Chef AI keeps the calories you have left today in mind.' },
  { path: '/', target: 'nav-settings', title: 'Your account', text: 'Open Settings to change your goals, profile and reminders, log out, or replay this tutorial.' },
]

export default function Tour({ onDone }) {
  const [index, setIndex] = useState(0)
  const [box, setBox] = useState(null)
  const step = STEPS[index]
  const last = index === STEPS.length - 1

  useEffect(() => {
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = ''
    }
  }, [])

  const navigate = useNavigate()
  const { pathname } = useLocation()
  const path = step.path || '/'
  const onPage = path === '/' ? pathname === '/' : pathname.startsWith(path)

  useEffect(() => {
    setBox(null)
    if (!onPage) {
      navigate(path)
      return
    }
    // The page may still be rendering after a move, so look for the target a few times.
    let tries = 0
    let timer
    const find = () => {
      const el = [...document.querySelectorAll(`[data-tour="${step.target}"]`)].find((e) => e.offsetWidth > 0)
      if (el) {
        el.scrollIntoView({ block: 'center' })
        setBox(el.getBoundingClientRect())
      } else if (tries++ < 20) {
        timer = setTimeout(find, 50)
      }
    }
    find()
    return () => clearTimeout(timer)
  }, [step, onPage, path, navigate])

  function next() {
    if (last) onDone()
    else setIndex(index + 1)
  }

  function skip(e) {
    e.stopPropagation()
    onDone()
  }

  const tipAtTop = box && box.top > window.innerHeight / 2

  return (
    <div className="fixed inset-0 z-[80] cursor-pointer" onClick={next}>
      {box ? (
        <div
          className="absolute rounded-2xl ring-4 ring-white/90"
          style={{
            top: box.top - 8,
            left: box.left - 8,
            width: box.width + 16,
            height: box.height + 16,
            boxShadow: '0 0 0 9999px rgba(15, 46, 30, 0.74)',
          }}
        />
      ) : (
        <div className="absolute inset-0 bg-[rgba(15,46,30,0.74)]" />
      )}

      <div
        key={index}
        className={cx(
          'absolute left-1/2 flex w-[calc(100%-32px)] max-w-[380px] -translate-x-1/2 animate-pop gap-3 rounded-2xl bg-pine-900 p-4 text-white shadow-2xl',
          tipAtTop ? 'top-4' : 'bottom-4',
        )}
      >
        <div className="flex-1">
          <p className="text-xs font-bold text-mint">
            {index + 1} / {STEPS.length}
          </p>
          <h2 className="text-lg font-extrabold">{step.title}</h2>
          <p className="mt-1 text-sm text-[#e3f0e6]">{step.text}</p>
          <div className="mt-3 flex items-center gap-4">
            <span className="rounded-full bg-white px-3 py-1 text-sm font-extrabold text-pine-700">{last ? 'Finish' : 'Next'}</span>
            <button type="button" onClick={skip} className="text-sm font-bold text-[#cfe6d3] underline">
              Skip tutorial
            </button>
          </div>
        </div>
        <span className="grid h-14 w-14 flex-none place-items-center rounded-full bg-mint">
          <Mascot size={38} />
        </span>
      </div>
    </div>
  )
}
