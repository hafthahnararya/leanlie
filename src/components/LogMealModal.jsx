import { useState } from 'react'
import Modal, { DialogActions } from './Modal'
import { Button, Chip, Field, inputClass, selectClass, cx } from './ui'
import { PLATES } from '../data/seed'
import { portionNutrition } from '../lib/nutrition'
import { currentTime } from '../lib/dates'
import { kcal } from '../lib/format'

const PORTION_SIZES = [0.5, 1, 1.5, 2]

function PreviewTile({ label, value, highlight }) {
  return (
    <div className={cx('rounded-xl px-0.5 py-2', highlight ? 'bg-blush-100' : 'bg-mint')}>
      <small className="block text-xs font-bold text-muted">{label}</small>
      <b className="tabular-nums">{value}</b>
    </div>
  )
}

// Two ways to log: weigh the plate on a scale (minus the plate), or pick a number of portions.
export default function LogMealModal({ batches, initialBatchId, editing, onSubmit, onClose }) {
  const isEdit = Boolean(editing)
  const [batchId, setBatchId] = useState(editing?.batchId || initialBatchId || batches[0]?.id)
  const [mode, setMode] = useState('scale')
  const [scaleGrams, setScaleGrams] = useState(editing ? String(Math.round(editing.grams)) : '')
  const [plateId, setPlateId] = useState(isEdit ? 'none' : 'plate')
  const [portions, setPortions] = useState(1)
  const [time, setTime] = useState(editing?.time || currentTime())

  const batch = batches.find((b) => b.id === batchId)
  const portionGrams = batch.totalGrams / (batch.servings || 1)
  const plate = PLATES.find((p) => p.id === plateId)

  const net = mode === 'portion' ? Math.round(portions * portionGrams) : Math.max(0, (Number(scaleGrams) || 0) - plate.grams)
  const available = batch.remainingGrams + (editing ? editing.grams : 0)
  const tooMuch = net > available
  const canSave = net > 0 && !tooMuch
  const preview = portionNutrition(batch.per100, net)

  const submit = (e) => {
    e.preventDefault()
    if (canSave) onSubmit({ batchId, grams: net, time })
  }

  return (
    <Modal title={isEdit ? 'Edit portion' : 'Log a meal'} onClose={onClose}>
      <form onSubmit={submit}>
        <Field label="Dish" htmlFor="log-dish">
          <select id="log-dish" className={selectClass} value={batchId} disabled={isEdit} onChange={(e) => setBatchId(e.target.value)}>
            {batches.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name} · {kcal(b.remainingGrams)} g left
              </option>
            ))}
          </select>
        </Field>

        {!isEdit && (
          <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="How to log">
            <Chip pressed={mode === 'scale'} onClick={() => setMode('scale')}>
              Weigh on scale
            </Chip>
            <Chip pressed={mode === 'portion'} onClick={() => setMode('portion')}>
              By portion
            </Chip>
          </div>
        )}

        {mode === 'portion' ? (
          <div className="mt-3 flex flex-wrap gap-2">
            {PORTION_SIZES.map((size) => (
              <Chip key={size} pressed={portions === size} onClick={() => setPortions(size)}>
                {size} portion{size > 1 ? 's' : ''} · {kcal(size * portionGrams)} g
              </Chip>
            ))}
          </div>
        ) : (
          <div className="my-3 grid grid-cols-2 gap-3">
            <Field label={isEdit ? 'Food weight (g)' : 'Weight on the scale (g)'} htmlFor="log-grams">
              <input
                id="log-grams"
                type="number"
                min="0"
                step="5"
                inputMode="numeric"
                placeholder="e.g. 690"
                className={inputClass}
                value={scaleGrams}
                onChange={(e) => setScaleGrams(e.target.value)}
                autoFocus
              />
            </Field>
            <Field label="Plate" htmlFor="log-plate">
              <select id="log-plate" className={selectClass} value={plateId} onChange={(e) => setPlateId(e.target.value)}>
                {PLATES.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                    {p.grams ? ` · ${p.grams} g` : ''}
                  </option>
                ))}
              </select>
            </Field>
          </div>
        )}

        <Field label="Time" htmlFor="log-time" className="mt-3 max-w-40">
          <input id="log-time" type="time" className={inputClass} value={time} onChange={(e) => setTime(e.target.value || time)} />
        </Field>

        <div className="mb-1.5 mt-3.5 grid grid-cols-2 gap-2 text-center sm:grid-cols-4">
          <PreviewTile label="kcal" value={kcal(preview.kcal)} highlight />
          <PreviewTile label="Net g" value={kcal(net)} />
          <PreviewTile label="Protein" value={`${kcal(preview.protein)} g`} />
          <PreviewTile label="Left after" value={`${kcal(Math.max(0, available - net))} g`} />
        </div>
        <p className="mb-1.5 min-h-5 text-[13px] font-bold text-berry">
          {tooMuch ? `That is more than the ${kcal(available)} g left of this dish.` : ''}
        </p>

        <DialogActions>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={!canSave}>
            {isEdit ? 'Save changes' : 'Log portion'}
          </Button>
        </DialogActions>
      </form>
    </Modal>
  )
}
