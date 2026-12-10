import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import PageHeader from '../components/PageHeader'
import Icon from '../components/Icon'
import { Button, Card, Chip, cx, selectClass } from '../components/ui'
import { DISCOVER_RECIPES as DISHES } from '../data/discover'
import { KEYS, SEED } from '../data/seed'
import useStoredState from '../hooks/useStoredState'
import { currentTime, today } from '../lib/dates'
import { kcal } from '../lib/format'
import { makeId } from '../lib/storage'
import { newRecipe } from '../lib/recipes'
import { toast } from '../components/Toaster'

const PORTIONS = [
  { amount: 0.5, label: '½ serving' },
  { amount: 1, label: '1 serving' },
  { amount: 1.5, label: '1½ servings' },
  { amount: 2, label: '2 servings' },
]

export default function Scan() {
  const navigate = useNavigate()
  const [logs, setLogs] = useStoredState(KEYS.logs, SEED.logs)
  const [recipes, setRecipes] = useStoredState(KEYS.recipes, SEED.recipes)
  const [saved, setSaved] = useStoredState(KEYS.savedDiscover, SEED.savedDiscover)
  const [photo, setPhoto] = useState(null)
  const [scanning, setScanning] = useState(false)
  const [guesses, setGuesses] = useState([])
  const [dishId, setDishId] = useState(null)
  const [portion, setPortion] = useState(1)

  const pickPhoto = (file) => {
    if (!file || !file.type.startsWith('image/')) return
    setPhoto(URL.createObjectURL(file))
    setScanning(true)

    const first = file.size % DISHES.length
    const top3 = [0, 1, 2].map((n) => DISHES[(first + n * 4) % DISHES.length])
    setGuesses(top3)
    setDishId(top3[0].id)
    setPortion(1)
    setTimeout(() => setScanning(false), 1800)
  }

  const reset = () => {
    setPhoto(null)
    setGuesses([])
  }

  const dish = DISHES.find((d) => d.id === dishId)
  const amount = dish && {
    kcal: dish.kcal * portion,
    protein: dish.protein * portion,
    carbs: dish.carbs * portion,
    fat: dish.fat * portion,
    grams: dish.grams * portion,
  }

  const savedId = dish && saved[dish.id] && recipes.some((r) => r.id === saved[dish.id]) ? saved[dish.id] : null

  const saveRecipe = () => {
    const recipe = {
      ...newRecipe(dish.name, dish.servings, dish.image),
      estimate: { kcal: dish.kcal, protein: dish.protein, carbs: dish.carbs, fat: dish.fat },
    }
    setRecipes([...recipes, recipe])
    setSaved({ ...saved, [dish.id]: recipe.id })
    toast(`${dish.name} saved to your recipes`)
  }

  const logIt = () => {
    const entry = {
      id: makeId('log'),
      date: today(),
      time: currentTime(),
      batchId: null,
      name: dish.name,
      grams: Math.round(amount.grams),
      kcal: Math.round(amount.kcal),
      protein: Math.round(amount.protein),
      carbs: Math.round(amount.carbs),
      fat: Math.round(amount.fat),
    }
    setLogs([...logs, entry])
    navigate('/', { state: { toast: `Logged ${kcal(entry.kcal)} kcal of ${dish.name}` } })
  }

  return (
    <>
      <PageHeader
        title={
          <>
            <span className="md:hidden">Scan food</span>
            <span className="hidden md:inline">Upload a food photo</span>
          </>
        }
        subtitle="Leanlie guesses the dish and its calories. Check it, then log it."
      />

      <div className="mx-auto grid max-w-[960px] items-start gap-4 md:grid-cols-2">
        <Card className="overflow-hidden p-0">
          {photo ? (
            <div className="relative aspect-square bg-ink">
              <img src={photo} alt="Your food" className="h-full w-full object-cover" />
              {scanning && (
                <>
                  <div className="absolute inset-0 bg-pine-900/30" />
                  <div className="absolute inset-x-[6%] h-1 animate-scan rounded-full bg-mint shadow-[0_0_18px_4px_rgba(214,241,222,0.9)]" />
                  <ScanCorners />
                  <p className="absolute inset-x-0 bottom-4 text-center font-extrabold text-white">Scanning your food…</p>
                </>
              )}
            </div>
          ) : (
            <>
              <PhonePicker onPick={pickPhoto} />
              <DesktopPicker onPick={pickPhoto} />
            </>
          )}
        </Card>

        {photo && !scanning && dish ? (
          <Card className="grid animate-pop gap-4">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-wide text-muted">Best guess</p>
              <h2 className="text-2xl font-extrabold">{dish.name}</h2>
            </div>

            <div>
              <p className="mb-2 text-sm font-bold">Not right? Pick the dish</p>
              <div className="flex flex-wrap gap-2">
                {guesses.map((g) => (
                  <Chip key={g.id} pressed={g.id === dishId} onClick={() => setDishId(g.id)}>
                    {g.name}
                  </Chip>
                ))}
              </div>
              <select className={cx(selectClass, 'mt-2')} value={dishId} onChange={(e) => setDishId(e.target.value)} aria-label="All dishes">
                {DISHES.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <p className="mb-2 text-sm font-bold">How much did you eat?</p>
              <div className="flex flex-wrap gap-2">
                {PORTIONS.map((p) => (
                  <Chip key={p.amount} pressed={p.amount === portion} onClick={() => setPortion(p.amount)}>
                    {p.label}
                  </Chip>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-4 gap-2 text-center">
              <Stat label="kcal" value={kcal(amount.kcal)} highlight />
              <Stat label="Protein" value={`${kcal(amount.protein)} g`} />
              <Stat label="Carbs" value={`${kcal(amount.carbs)} g`} />
              <Stat label="Fat" value={`${kcal(amount.fat)} g`} />
            </div>

            <div className="flex flex-wrap gap-2">
              <Button className="flex-1" onClick={logIt}>
                <Icon name="check" size={18} />
                Log to today
              </Button>
              {savedId ? (
                <Button variant="white" className="border-[1.5px] border-line" onClick={() => navigate(`/recipes/${savedId}`)}>
                  <Icon name="book" size={18} />
                  Open recipe
                </Button>
              ) : (
                <Button variant="pink" onClick={saveRecipe}>
                  <Icon name="plus" size={18} />
                  Save recipe
                </Button>
              )}
            </div>
            <Button variant="ghost" size="sm" className="justify-self-start" onClick={reset}>
              Try another photo
            </Button>
            <p className="text-xs text-muted">Prototype: the dish guess is simulated, so always check it.</p>
          </Card>
        ) : (
          !photo && <Tips />
        )}
      </div>
    </>
  )
}

function PhonePicker({ onPick }) {
  return (
    <div className="grid gap-3 p-5 md:hidden">
      <div className="relative grid aspect-square place-items-center rounded-2xl bg-pine-900 text-white">
        <ScanCorners />
        <div className="grid justify-items-center gap-2 text-center">
          <Icon name="camera" size={40} />
          <p className="px-6 font-bold">Point your camera at your plate</p>
        </div>
      </div>
      <label className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-pine-700 px-4 py-3 font-extrabold text-white hover:bg-pine-900">
        <Icon name="camera" size={20} />
        Take a photo
        <input type="file" accept="image/*" capture="environment" hidden onChange={(e) => onPick(e.target.files[0])} />
      </label>
      <label className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-pine-700 px-4 py-3 font-extrabold text-pine-700">
        <Icon name="image" size={20} />
        Choose from gallery
        <input type="file" accept="image/*" hidden onChange={(e) => onPick(e.target.files[0])} />
      </label>
    </div>
  )
}

function DesktopPicker({ onPick }) {
  const [over, setOver] = useState(false)
  return (
    <label
      className={cx(
        'm-5 hidden aspect-square cursor-pointer flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed p-6 text-center transition-colors md:flex',
        over ? 'border-blush-500 bg-blush-100' : 'border-pine-300 bg-paper hover:bg-mint',
      )}
      onDragOver={(e) => {
        e.preventDefault()
        setOver(true)
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault()
        setOver(false)
        onPick(e.dataTransfer.files[0])
      }}
    >
      <span className="grid h-16 w-16 place-items-center rounded-full bg-white text-pine-700 shadow-sm">
        <Icon name="upload" size={30} />
      </span>
      <span className="text-lg font-extrabold">Drag a food photo here</span>
      <span className="text-sm text-muted">
        or <span className="font-extrabold text-pine-700 underline">browse your files</span> (JPG or PNG)
      </span>
      <input type="file" accept="image/*" hidden onChange={(e) => onPick(e.target.files[0])} />
    </label>
  )
}

function Tips() {
  return (
    <Card>
      <h2 className="mb-3 text-lg font-extrabold">For a better guess</h2>
      <ul className="grid gap-2.5 text-sm">
        <li>📸 Take the photo from above, with the whole plate in view.</li>
        <li>💡 Use good light and avoid strong shadows.</li>
        <li>🍽️ One dish per photo works best.</li>
        <li>✏️ You can always change the dish and portion before logging.</li>
      </ul>
    </Card>
  )
}

function ScanCorners() {
  const corner = 'absolute h-8 w-8 border-white'
  return (
    <>
      <span className={cx(corner, 'left-4 top-4 rounded-tl-xl border-l-4 border-t-4')} />
      <span className={cx(corner, 'right-4 top-4 rounded-tr-xl border-r-4 border-t-4')} />
      <span className={cx(corner, 'bottom-4 left-4 rounded-bl-xl border-b-4 border-l-4')} />
      <span className={cx(corner, 'bottom-4 right-4 rounded-br-xl border-b-4 border-r-4')} />
    </>
  )
}

function Stat({ label, value, highlight }) {
  return (
    <div className={cx('rounded-xl px-1 py-2.5', highlight ? 'bg-pine-700 text-white' : 'bg-paper')}>
      <div className="font-extrabold tabular-nums">{value}</div>
      <div className={cx('text-[11px] font-bold', highlight ? 'text-mint' : 'text-muted')}>{label}</div>
    </div>
  )
}
