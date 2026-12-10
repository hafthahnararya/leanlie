import { useState } from 'react'
import PageHeader from '../components/PageHeader'
import Icon from '../components/Icon'
import EmptyState from '../components/EmptyState'
import { Button, Card, ProgressBar, Tag, cx } from '../components/ui'
import LogMealModal from '../components/LogMealModal'
import { ConfirmDialog } from '../components/Modal'
import { toast } from '../components/Toaster'
import useStoredState from '../hooks/useStoredState'
import { KEYS, SEED } from '../data/seed'
import { addPortion } from '../lib/logbook'
import DishImage from '../components/DishImage'
import { today, relativeDay, formatLong, daysBetween } from '../lib/dates'
import { kcal } from '../lib/format'

// Shrinks a photo before storing it, so localStorage does not fill up after a few uploads.
function resizePhoto(file, maxWidth = 640) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = reject
    reader.onload = () => {
      const img = new Image()
      img.onerror = reject
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width)
        const canvas = document.createElement('canvas')
        canvas.width = Math.round(img.width * scale)
        canvas.height = Math.round(img.height * scale)
        canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height)
        resolve(canvas.toDataURL('image/jpeg', 0.78))
      }
      img.src = reader.result
    }
    reader.readAsDataURL(file)
  })
}

function BatchCard({ batch, onLog, onDiscard, onPhoto }) {
  const eaten = batch.totalGrams - batch.remainingGrams
  const age = daysBetween(batch.cookedOn, today())

  return (
    <article className="flex min-w-0 flex-[0_0_100%] flex-col overflow-hidden rounded-2xl border border-line bg-white md:flex-[0_0_calc((100%-20px)/2)] desk:flex-[0_0_calc((100%-40px)/3)] wide:flex-[0_0_calc((100%-60px)/4)]">
      <div className="relative aspect-[16/10] bg-mint">
        <DishImage src={batch.photo || batch.image} name={batch.name} alt={batch.name} className="block h-full w-full object-cover" />
        <label className="absolute bottom-2.5 right-2.5 inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-white/95 px-[11px] py-[5px] text-xs font-extrabold text-pine-700">
          <Icon name="camera" size={16} />
          Photo
          <input type="file" accept="image/*" hidden onChange={(e) => e.target.files[0] && onPhoto(e.target.files[0])} />
        </label>
      </div>
      <div className="flex flex-1 flex-col gap-2 px-4 pb-4 pt-3.5">
        <div className="flex items-start justify-between gap-2">
          <h3 className="min-w-0 text-lg font-extrabold">{batch.name}</h3>
          <Tag tone="green">{kcal(batch.per100.kcal)} kcal / 100 g</Tag>
        </div>
        <p className={cx('text-[13px] font-bold', age >= 3 ? 'text-berry' : 'text-muted')}>
          {age === 0 ? 'Cooked today' : `Cooked ${age} day${age > 1 ? 's' : ''} ago`}
          {age >= 3 && ' · eat soon'}
        </p>
        <ProgressBar value={(eaten / batch.totalGrams) * 100} />
        <p className="text-sm tabular-nums">
          <b>{kcal(eaten)} g</b> eaten <span className="text-muted">of {kcal(batch.totalGrams)} g</span>
        </p>
        <div className="mt-auto flex flex-wrap gap-2 pt-1.5">
          <Button size="sm" onClick={onLog} disabled={batch.remainingGrams <= 0}>
            Log a portion
          </Button>
          <Button variant="ghost" size="sm" onClick={onDiscard}>
            Discard
          </Button>
        </div>
      </div>
    </article>
  )
}

export default function Batches() {
  const [batches, setBatches] = useStoredState(KEYS.batches, SEED.batches)
  const [logs, setLogs] = useStoredState(KEYS.logs, SEED.logs)
  const [logging, setLogging] = useState(null)
  const [discarding, setDiscarding] = useState(null)

  const submitLog = ({ batchId, grams, time }) => {
    const next = addPortion({ logs, batches }, { batchId, grams, date: today(), time })
    setLogs(next.logs)
    setBatches(next.batches)
    setLogging(null)
    toast(`Logged ${kcal(next.entry.kcal)} kcal of ${next.entry.name}`)
  }

  const discard = () => {
    const batch = discarding
    const index = batches.findIndex((b) => b.id === batch.id)
    setBatches(batches.filter((b) => b.id !== batch.id))
    setDiscarding(null)
    toast(`Discarded ${batch.name}`, {
      label: 'Undo',
      onClick: () => setBatches((current) => [...current.slice(0, index), batch, ...current.slice(index)]),
    })
  }

  const addPhoto = async (batch, file) => {
    try {
      const photo = await resizePhoto(file)
      setBatches((current) => current.map((b) => (b.id === batch.id ? { ...b, photo } : b)))
      toast(`Photo added to ${batch.name}`)
    } catch {
      toast('That file could not be read as an image.')
    }
  }

  // Newest cook first, grouped by the day it was cooked.
  const groups = []
  ;[...batches]
    .sort((a, b) => b.cookedOn.localeCompare(a.cookedOn))
    .forEach((batch) => {
      const group = groups.find((g) => g.date === batch.cookedOn)
      if (group) group.items.push(batch)
      else groups.push({ date: batch.cookedOn, items: [batch] })
    })

  return (
    <>
      <PageHeader title="Batches" subtitle="Everything you cooked, newest first" />

      {!batches.length ? (
        <Card>
          <EmptyState
            title="No batches yet"
            action={
              <Button size="sm" to="/recipes">
                Go to Recipes
              </Button>
            }
          >
            Cook a recipe and it becomes a batch you can log portions from.
          </EmptyState>
        </Card>
      ) : (
        <div className="grid gap-[34px]">
          {groups.map((group) => {
            const label = relativeDay(group.date)
            return (
              <section key={group.date}>
                <h2 className="mb-3.5 flex items-baseline gap-3 text-lg font-extrabold after:h-px after:flex-1 after:self-center after:bg-line after:content-['']">
                  <span>{label}</span>
                  {label !== formatLong(group.date) && <small className="text-[13px] font-bold text-muted">{formatLong(group.date)}</small>}
                </h2>
                {/* Fixed-width cards, centered, so a day with one dish sits in the middle. */}
                <div className="flex flex-wrap justify-center gap-5">
                  {group.items.map((batch) => (
                    <BatchCard
                      key={batch.id}
                      batch={batch}
                      onLog={() => setLogging(batch.id)}
                      onDiscard={() => setDiscarding(batch)}
                      onPhoto={(file) => addPhoto(batch, file)}
                    />
                  ))}
                </div>
              </section>
            )
          })}
        </div>
      )}

      {logging && <LogMealModal batches={batches} initialBatchId={logging} onSubmit={submitLog} onClose={() => setLogging(null)} />}

      {discarding && (
        <ConfirmDialog
          title={`Discard ${discarding.name}?`}
          message="The batch leaves your list. Portions you already logged stay in your history."
          confirmLabel="Discard"
          onConfirm={discard}
          onCancel={() => setDiscarding(null)}
        />
      )}
    </>
  )
}
