import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import PageHeader from '../components/PageHeader'
import Icon from '../components/Icon'
import MacroSplit from '../components/MacroSplit'
import { ConfirmDialog } from '../components/Modal'
import { Button, Card, CardTitle, Field, inputClass, cx } from '../components/ui'
import { toast } from '../components/Toaster'
import useStoredState from '../hooks/useStoredState'
import { KEYS, SEED, DEFAULT_GOALS } from '../data/seed'
import { clearAll } from '../lib/storage'
import { currentAccount, signOut } from '../lib/session'
import { downloadAccountsCsv, listAccounts, updateAccount } from '../lib/accounts'
import { macroCalories } from '../lib/nutrition'
import { kcal } from '../lib/format'

const GOAL_FIELDS = [
  { key: 'kcal', label: 'Calories', unit: 'kcal' },
  { key: 'protein', label: 'Protein', unit: 'g' },
  { key: 'carbs', label: 'Carbs', unit: 'g' },
  { key: 'fat', label: 'Fat', unit: 'g' },
]

const MEAL_TIMES = [
  { key: 'breakfast', label: 'Breakfast' },
  { key: 'lunch', label: 'Lunch' },
  { key: 'dinner', label: 'Dinner' },
]

// Keeps its own text so the field can be empty while typing; only positive numbers are saved.
function NumberField({ id, label, unit, value, onChange }) {
  const [text, setText] = useState(String(value))

  useEffect(() => {
    setText((current) => (Number(current) === value ? current : String(value)))
  }, [value])

  const handleChange = (e) => {
    setText(e.target.value)
    const n = Number(e.target.value)
    if (n > 0) onChange(n)
  }

  return (
    <Field label={`${label} (${unit})`} htmlFor={id}>
      <input id={id} type="number" min="1" inputMode="decimal" className={inputClass} value={text} onChange={handleChange} />
    </Field>
  )
}

function Switch({ label, description, checked, onChange, first }) {
  return (
    <div className={cx('flex items-center justify-between gap-4', first ? 'pb-3' : 'border-t border-line py-3')}>
      <div>
        <b className="block text-sm">{label}</b>
        <span className="text-sm text-muted">{description}</span>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={cx('relative h-[26px] w-11 flex-none rounded-full transition-colors', checked ? 'bg-pine-700' : 'bg-[#a9beaf]')}
      >
        <i className={cx('absolute top-[3px] h-5 w-5 rounded-full bg-white transition-[left]', checked ? 'left-[21px]' : 'left-[3px]')} />
      </button>
    </div>
  )
}

export default function Settings() {
  const navigate = useNavigate()
  const [settings, setSettings] = useStoredState(KEYS.settings, SEED.settings)
  const [confirm, setConfirm] = useState(null) // 'logout' | 'reset'
  const { goals, profile, reminders } = settings
  const account = currentAccount()
  const accountCount = listAccounts().length

  const setGoal = (key, value) => setSettings({ ...settings, goals: { ...goals, [key]: value } })
  const setProfile = (changes) => setSettings({ ...settings, profile: { ...profile, ...changes } })
  const setReminders = (changes) => setSettings({ ...settings, reminders: { ...reminders, ...changes } })

  const macroKcal = Object.values(macroCalories(goals)).reduce((a, b) => a + b, 0)
  const gap = macroKcal - goals.kcal

  const resetDemo = () => {
    clearAll()
    window.location.assign('/')
  }

  return (
    <>
      <PageHeader title="Settings" subtitle="Your profile, goals and reminders. Changes save as you type.">
        <Button variant="dangerOutline" onClick={() => setConfirm('logout')}>
          <Icon name="back" size={18} />
          Log out
        </Button>
      </PageHeader>

      <div className="grid items-start gap-4 lg:grid-cols-2">
        <Card>
          <CardTitle title="Daily goals" subtitle="Targets used on the dashboard and charts" />
          <div className="grid grid-cols-2 gap-3">
            {GOAL_FIELDS.map((f) => (
              <NumberField key={f.key} id={`goal-${f.key}`} label={f.label} unit={f.unit} value={goals[f.key]} onChange={(v) => setGoal(f.key, v)} />
            ))}
          </div>
        </Card>

        <Card>
          <CardTitle title="Macro split" subtitle="Share of your calories from each macro" />
          <MacroSplit protein={goals.protein} carbs={goals.carbs} fat={goals.fat} />
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <p className="min-w-[200px] flex-1 text-sm text-muted tabular-nums">
              Your macros add up to {kcal(macroKcal)} kcal,{' '}
              {Math.abs(gap) <= 50 ? 'which matches your calorie goal.' : `${kcal(Math.abs(gap))} kcal ${gap > 0 ? 'over' : 'under'} your calorie goal.`}
            </p>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setSettings({ ...settings, goals: { ...DEFAULT_GOALS } })
                toast('Goals reset to suggested')
              }}
            >
              Reset to suggested
            </Button>
          </div>
        </Card>

        <Card>
          <CardTitle title="Body" subtitle="Used for BMI and your weight goal" />
          <div className="grid grid-cols-2 gap-3">
            <Field label="Name" htmlFor="profile-name" className="col-span-2">
              <input
                id="profile-name"
                type="text"
                autoComplete="name"
                placeholder="Your name"
                className={inputClass}
                value={profile.name}
                onChange={(e) => setProfile({ name: e.target.value })}
              />
            </Field>
            <NumberField id="profile-height" label="Height" unit="cm" value={profile.heightCm} onChange={(v) => setProfile({ heightCm: v })} />
            <NumberField id="profile-goal" label="Goal weight" unit="kg" value={profile.goalWeight} onChange={(v) => setProfile({ goalWeight: v })} />
          </div>
        </Card>

        <Card>
          <CardTitle title="Reminders" subtitle="Gentle nudges, never more than three a day" />
          <Switch
            first
            label="Meal reminders"
            description="A nudge if nothing is logged by these times"
            checked={reminders.meals}
            onChange={(meals) => setReminders({ meals })}
          />
          {reminders.meals && (
            <div className="grid gap-3 pb-3.5 sm:grid-cols-3">
              {MEAL_TIMES.map((m) => (
                <Field key={m.key} label={m.label} htmlFor={`time-${m.key}`}>
                  <input
                    id={`time-${m.key}`}
                    type="time"
                    className={inputClass}
                    value={reminders.times[m.key]}
                    onChange={(e) => setReminders({ times: { ...reminders.times, [m.key]: e.target.value } })}
                  />
                </Field>
              ))}
            </div>
          )}
          <Switch
            label="Weekly summary"
            description="Your calorie and weight recap every Monday"
            checked={reminders.weekly}
            onChange={(weekly) => setReminders({ weekly })}
          />
        </Card>

        <Card>
          <CardTitle title="Account" subtitle="Accounts are saved in this browser only" />
          {account && (
            <p className="mb-3 text-sm">
              Signed in as <b>{account.name}</b> <span className="text-muted">({account.email})</span>
            </p>
          )}
          <p className="mb-3 text-sm text-muted">
            {accountCount} {accountCount === 1 ? 'account' : 'accounts'} on this browser. While the dev server runs, they’re also copied to{' '}
            <code className="rounded bg-paper px-1 font-semibold">data/accounts.csv</code>. Passwords are saved as hashes, never as typed.
          </p>
          <div className="flex flex-wrap gap-2">
            <Button variant="ghost" size="sm" onClick={downloadAccountsCsv}>
              Download accounts (.csv)
            </Button>
            {account && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  updateAccount(account.id, { tutorialDoneAt: null })
                  navigate('/')
                }}
              >
                Replay tutorial
              </Button>
            )}
          </div>
        </Card>

        <Card>
          <CardTitle title="Demo data" subtitle="Everything is stored in this browser only" />
          <p className="mb-3 text-sm text-muted">
            Resetting clears your recipes, batches, logs and settings, then loads the sample data again. Accounts are kept.
          </p>
          <Button variant="dangerOutline" size="sm" onClick={() => setConfirm('reset')}>
            Reset demo data
          </Button>
        </Card>
      </div>

      {confirm === 'logout' && (
        <ConfirmDialog
          title="Log out of Leanlie?"
          message="You can log back in any time. Your recipes and batches stay as they are."
          confirmLabel="Log out"
          onConfirm={() => {
            signOut()
            navigate('/signin', { replace: true, state: { toast: 'You’re logged out' } })
          }}
          onCancel={() => setConfirm(null)}
        />
      )}

      {confirm === 'reset' && (
        <ConfirmDialog
          title="Reset all data?"
          message="This clears everything Leanlie saved in this browser and brings back the sample data."
          confirmLabel="Reset"
          onConfirm={resetDemo}
          onCancel={() => setConfirm(null)}
        />
      )}
    </>
  )
}
