import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import Buddy from '../../components/Buddy'
import Icon from '../../components/Icon'
import { Button, cx, inputClass } from '../../components/ui'
import { KEYS, SEED } from '../../data/seed'
import { updateAccount } from '../../lib/accounts'
import { kcal as formatKcal } from '../../lib/format'
import { ACTIVITY, GOALS, dailyCalories, planGoals } from '../../lib/plan'
import { currentAccount } from '../../lib/session'
import { load, save } from '../../lib/storage'

const SEX = [
  { id: 'female', label: 'Female' },
  { id: 'male', label: 'Male' },
  { id: 'other', label: 'Prefer not to say' },
]

const COOKING = ['Indonesian home food', 'Meal prep in batches', 'Quick weekday meals', 'Soups and stews', 'Rice bowls', 'Salads', 'Baking', 'Other']

const STEPS = ['name', 'goal', 'about', 'body', 'activity', 'cooking', 'plan']

// Number typed into a text field, or NaN while it's empty / half-typed.
const num = (text) => (String(text).trim() === '' ? NaN : Number(text))
const between = (n, min, max) => n >= min && n <= max

function OptionChip({ selected, onClick, children }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={cx(
        'rounded-full border-[1.5px] px-3.5 py-2 text-sm font-bold transition-colors',
        selected ? 'border-blush-500 bg-blush-100 text-berry' : 'border-transparent bg-paper text-ink hover:border-line',
      )}
    >
      {children}
    </button>
  )
}

function OptionCard({ selected, onClick, title, detail }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={cx(
        'w-full rounded-2xl border-[1.5px] px-4 py-3 text-left transition-colors',
        selected ? 'border-blush-500 bg-blush-100' : 'border-transparent bg-paper hover:border-line',
      )}
    >
      <b className={cx('block text-[15px]', selected ? 'text-berry' : 'text-ink')}>{title}</b>
      <span className="text-sm text-muted">{detail}</span>
    </button>
  )
}

function NumberInput({ id, label, unit, value, onChange }) {
  return (
    <label htmlFor={id} className="grid gap-1">
      <span className="text-[13px] font-extrabold text-muted">{label}</span>
      <span className="relative">
        <input
          id={id}
          type="number"
          inputMode="decimal"
          className={cx(inputClass, 'py-2.5 pr-12')}
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
        <span className="absolute top-1/2 right-3.5 -translate-y-1/2 text-sm font-bold text-muted">{unit}</span>
      </span>
    </label>
  )
}

// First-run questions after creating an account. Answers set the daily goals and are saved
// on the account (localStorage + data/accounts.csv). Every question can be skipped.
export default function Onboarding() {
  const navigate = useNavigate()
  const account = currentAccount()
  const [step, setStep] = useState(0)
  const [a, setA] = useState({
    name: account?.name ?? '',
    goal: '',
    sex: '',
    age: '',
    heightCm: '',
    weightKg: '',
    goalWeightKg: '',
    activity: '',
    cooking: [],
  })
  const set = (changes) => setA((prev) => ({ ...prev, ...changes }))

  if (!account) return <Navigate to="/signin" replace />
  if (account.onboardedAt) return <Navigate to="/" replace />

  const id = STEPS[step]
  const firstName = a.name.trim().split(/\s+/)[0]
  const needsGoalWeight = a.goal === 'lose' || a.goal === 'gain'

  const profile = {
    goal: a.goal || null,
    sex: a.sex || null,
    age: num(a.age) || null,
    heightCm: num(a.heightCm) || null,
    weightKg: num(a.weightKg) || null,
    goalWeightKg: needsGoalWeight ? num(a.goalWeightKg) || null : num(a.weightKg) || null,
    activity: a.activity || null,
    cooking: a.cooking,
  }
  const goals = planGoals(profile)
  const calculated = Boolean(dailyCalories(profile))

  // What the step needs before Continue lights up, plus the mascot's line for it.
  const view = {
    name: {
      ready: true,
      title: firstName ? `Hi, ${firstName}!` : 'Hi!',
      subtitle: 'I’m Leanlie, your kitchen buddy. A few quick questions and I’ll set a daily target that fits you.',
      mood: 'hello',
      says: null,
    },
    goal: {
      ready: Boolean(a.goal),
      title: 'What’s your main goal?',
      subtitle: 'This sets whether your target is under, at or above what you burn.',
      mood: a.goal ? 'happy' : 'thinking',
      says: {
        '': 'Just pick one, okay?',
        lose: 'Slow and steady. About half a kilo a week.',
        maintain: 'Keeping it steady, nice!',
        gain: 'Let’s build you up a little.',
        healthier: 'Love it. Better food, no stress.',
      }[a.goal],
    },
    about: {
      ready: Boolean(a.sex) && between(num(a.age), 13, 100),
      title: 'Tell me a little about you',
      subtitle: 'Used to estimate how much energy your body burns at rest.',
      mood: a.sex && a.age ? 'happy' : 'thinking',
      says: a.age && !between(num(a.age), 13, 100) ? 'Hmm, age should be between 13 and 100.' : a.sex && a.age ? 'Got it, thanks!' : 'This stays on your device.',
    },
    body: {
      ready:
        between(num(a.heightCm), 100, 250) &&
        between(num(a.weightKg), 30, 300) &&
        (!needsGoalWeight || between(num(a.goalWeightKg), 30, 300)),
      title: 'Your height and weight',
      subtitle: needsGoalWeight ? 'And where you’d like to get to.' : 'Rough numbers are fine. You can change them later.',
      mood: a.heightCm && a.weightKg ? 'happy' : 'thinking',
      says:
        a.weightKg && a.goalWeightKg && needsGoalWeight
          ? `${Math.abs(num(a.weightKg) - num(a.goalWeightKg)).toFixed(1)} kg to go. We’ve got this.`
          : 'No judging here, promise.',
    },
    activity: {
      ready: Boolean(a.activity),
      title: 'How active is a normal week?',
      subtitle: 'Count your job, walking and workouts together.',
      mood: a.activity ? 'happy' : 'thinking',
      says: {
        '': 'Be honest, most of us sit a lot!',
        sitting: 'Same here, I mostly sit in the fridge.',
        light: 'A bit of moving, nice.',
        active: 'Ooh, sporty!',
        very: 'Wow, you’ll need plenty of fuel.',
      }[a.activity],
    },
    cooking: {
      ready: a.cooking.length > 0,
      title: 'What do you cook most?',
      subtitle: 'Pick all that apply. I’ll suggest recipes like these.',
      mood: a.cooking.length ? 'happy' : 'thinking',
      says: a.cooking.length > 2 ? 'A real home cook! I’m hungry already.' : a.cooking.length ? 'Yum, good choice.' : 'Anything you like to make?',
    },
    plan: {
      ready: true,
      title: 'Your daily plan',
      subtitle: calculated
        ? 'Based on your answers. You can change it any time in Settings.'
        : 'Some answers were skipped, so this is a standard target. Change it any time in Settings.',
      mood: 'cheer',
      says: 'Your plan is ready! Let me show you around.',
    },
  }[id]

  const next = () => (step < STEPS.length - 1 ? setStep(step + 1) : finish())
  const skip = () => {
    const cleared = {
      goal: { goal: '' },
      about: { sex: '', age: '' },
      body: { heightCm: '', weightKg: '', goalWeightKg: '' },
      activity: { activity: '' },
      cooking: { cooking: [] },
    }[id]
    if (cleared) set(cleared)
    next()
  }

  const finish = () => {
    const name = a.name.trim() || account.name
    const settings = load(KEYS.settings, SEED.settings)
    save(KEYS.settings, {
      ...settings,
      goals,
      profile: {
        ...settings.profile,
        name,
        ...(profile.heightCm && { heightCm: profile.heightCm }),
        ...(profile.goalWeightKg && { goalWeight: profile.goalWeightKg }),
      },
    })
    updateAccount(account.id, {
      name,
      profile: { ...profile, dailyKcal: goals.kcal },
      onboardedAt: new Date().toISOString(),
    })
    navigate('/', { replace: true })
  }

  return (
    <div className="flex min-h-dvh justify-center bg-paper sm:items-center sm:py-8">
      <div className="flex min-h-dvh w-full max-w-[460px] flex-col bg-white px-6 pt-5 pb-6 sm:min-h-[760px] sm:rounded-3xl sm:border sm:border-line sm:shadow-xl">
        {/* Progress */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setStep(step - 1)}
            disabled={step === 0}
            aria-label="Back"
            className="grid h-8 w-8 flex-none place-items-center rounded-lg text-muted hover:bg-paper disabled:invisible"
          >
            <Icon name="chevronLeft" size={20} />
          </button>
          <div className="flex flex-1 gap-1.5" role="progressbar" aria-valuemin={1} aria-valuemax={STEPS.length} aria-valuenow={step + 1}>
            {STEPS.map((s, i) => (
              <i key={s} className={cx('h-1.5 flex-1 rounded-full transition-colors', i <= step ? 'bg-blush-500' : 'bg-track')} />
            ))}
          </div>
          <span className="w-8 text-right text-xs font-bold text-muted tabular-nums">
            {step + 1}/{STEPS.length}
          </span>
        </div>

        {/* Question */}
        <div className="mt-6">
          {id === 'name' && <Buddy mood="hello" size={110} className="mt-4 mb-6" />}
          <h1 className={cx('text-[26px] leading-tight font-extrabold', id === 'name' && 'text-center')}>{view.title}</h1>
          <p className={cx('mt-1.5 text-muted', id === 'name' && 'text-center')}>{view.subtitle}</p>

          <div className="mt-5">
            {id === 'name' && (
              <label htmlFor="ob-name" className="grid gap-1">
                <span className="text-[13px] font-extrabold text-muted">What should I call you?</span>
                <input id="ob-name" className={cx(inputClass, 'py-2.5')} value={a.name} onChange={(e) => set({ name: e.target.value })} />
              </label>
            )}

            {id === 'goal' && (
              <div className="flex flex-wrap gap-2">
                {GOALS.map((g) => (
                  <OptionChip key={g.id} selected={a.goal === g.id} onClick={() => set({ goal: g.id })}>
                    {g.label}
                  </OptionChip>
                ))}
              </div>
            )}

            {id === 'about' && (
              <div className="grid gap-4">
                <div className="flex flex-wrap gap-2">
                  {SEX.map((s) => (
                    <OptionChip key={s.id} selected={a.sex === s.id} onClick={() => set({ sex: s.id })}>
                      {s.label}
                    </OptionChip>
                  ))}
                </div>
                <div className="max-w-[160px]">
                  <NumberInput id="ob-age" label="Age" unit="yrs" value={a.age} onChange={(age) => set({ age })} />
                </div>
              </div>
            )}

            {id === 'body' && (
              <div className="grid grid-cols-2 gap-3">
                <NumberInput id="ob-height" label="Height" unit="cm" value={a.heightCm} onChange={(heightCm) => set({ heightCm })} />
                <NumberInput id="ob-weight" label="Current weight" unit="kg" value={a.weightKg} onChange={(weightKg) => set({ weightKg })} />
                {needsGoalWeight && (
                  <NumberInput id="ob-goal-weight" label="Goal weight" unit="kg" value={a.goalWeightKg} onChange={(goalWeightKg) => set({ goalWeightKg })} />
                )}
              </div>
            )}

            {id === 'activity' && (
              <div className="grid gap-2">
                {ACTIVITY.map((x) => (
                  <OptionCard key={x.id} selected={a.activity === x.id} onClick={() => set({ activity: x.id })} title={x.label} detail={x.detail} />
                ))}
              </div>
            )}

            {id === 'cooking' && (
              <div className="flex flex-wrap gap-2">
                {COOKING.map((c) => {
                  const on = a.cooking.includes(c)
                  return (
                    <OptionChip
                      key={c}
                      selected={on}
                      onClick={() =>
                        setA((prev) => ({
                          ...prev,
                          cooking: prev.cooking.includes(c) ? prev.cooking.filter((x) => x !== c) : [...prev.cooking, c],
                        }))
                      }
                    >
                      {c}
                    </OptionChip>
                  )
                })}
              </div>
            )}

            {id === 'plan' && (
              <div className="rounded-2xl border border-[#bfd9c5] bg-[#e9f4ea] p-5 text-center">
                <p className="text-sm font-bold text-muted">Daily calories</p>
                <p className="text-[40px] leading-tight font-extrabold text-pine-700 tabular-nums">
                  {formatKcal(goals.kcal)} <span className="text-lg">kcal</span>
                </p>
                <div className="mt-3 grid grid-cols-3 gap-2">
                  {[
                    ['Protein', goals.protein],
                    ['Carbs', goals.carbs],
                    ['Fat', goals.fat],
                  ].map(([label, grams]) => (
                    <div key={label} className="rounded-xl bg-white px-2 py-2">
                      <b className="block text-lg tabular-nums">{grams} g</b>
                      <span className="text-xs font-bold text-muted">{label}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Mascot reaction */}
        <div className="grid flex-1 place-items-center py-6">{id !== 'name' && <Buddy says={view.says} mood={view.mood} />}</div>

        {/* Actions */}
        <Button className="w-full py-3" onClick={next} disabled={!view.ready}>
          {id === 'name' ? 'Let’s start' : id === 'plan' ? 'Start using Leanlie' : 'Continue'}
        </Button>
        <div className="mt-2 h-6 text-center">
          {!['name', 'plan'].includes(id) && (
            <button type="button" onClick={skip} className="text-sm font-bold text-muted underline hover:text-pine-700">
              Skip
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
