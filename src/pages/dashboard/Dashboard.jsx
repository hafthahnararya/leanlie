import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import PageHeader from '../../components/PageHeader'
import Icon from '../../components/Icon'
import CalorieRing from '../../components/CalorieRing'
import DayPicker from '../../components/DayPicker'
import LogMealModal from '../../components/LogMealModal'
import { Button, Card, CardTitle } from '../../components/ui'
import { toast } from '../../components/Toaster'
import MacroTiles from './MacroTiles'
import CaloriesCard from './CaloriesCard'
import BodyProgressCard from './BodyProgressCard'
import DayLog from './DayLog'
import MealIdea, { pickIdea } from './MealIdea'
import useStoredState from '../../hooks/useStoredState'
import { KEYS, SEED } from '../../data/seed'
import { addPortion, editPortion, removePortion, logsOn, caloriesOn } from '../../lib/logbook'
import { addUp, mealOf } from '../../lib/nutrition'
import { today, relativeDay, currentTime } from '../../lib/dates'
import { kcal, plural } from '../../lib/format'

export default function Dashboard() {
  const [logs, setLogs] = useStoredState(KEYS.logs, SEED.logs)
  const [batches, setBatches] = useStoredState(KEYS.batches, SEED.batches)
  const [history] = useStoredState(KEYS.history, SEED.history)
  const [weights] = useStoredState(KEYS.weights, SEED.weights)
  const [settings] = useStoredState(KEYS.settings, SEED.settings)
  const [modal, setModal] = useState(null) // { batchId } | { editing: entry }

  // The selected day lives in the URL (?day=2026-12-08), so it survives a refresh.
  const [params, setParams] = useSearchParams()
  const date = params.get('day') || today()
  const isToday = date === today()
  const selectDate = (d) => setParams(d === today() ? {} : { day: d })

  const goals = settings.goals
  const entries = logsOn(logs, date)
  const totals = addUp(entries)
  const eaten = entries.length ? totals.kcal : caloriesOn(logs, history, date)
  const kcalLeft = goals.kcal - eaten
  const hasDetail = entries.length > 0 || isToday

  const meal = mealOf(currentTime())
  const idea = isToday ? pickIdea(logs, batches, kcalLeft) : null

  const commit = (next) => {
    setLogs(next.logs)
    setBatches(next.batches)
  }

  const openLog = (batchId) => {
    if (!batches.length) {
      toast('Cook a batch first: open Recipes, weigh the finished pot, then log from it.')
      return
    }
    setModal({ batchId })
  }

  const submitLog = ({ batchId, grams, time }) => {
    if (modal.editing) {
      commit(editPortion({ logs, batches }, modal.editing.id, { grams, time }))
      toast(`Updated ${modal.editing.name} to ${kcal(grams)} g`)
    } else {
      const next = addPortion({ logs, batches }, { batchId, grams, date, time })
      commit(next)
      toast(`Logged ${kcal(next.entry.kcal)} kcal of ${next.entry.name}`)
    }
    setModal(null)
  }

  const remove = (entry) => {
    commit(removePortion({ logs, batches }, entry.id))
    toast(`Removed ${entry.name}`, { label: 'Undo', onClick: () => restore(entry) })
  }

  // Functional updates, so undo still works if something else changed in between.
  const restore = (entry) => {
    setLogs((current) => [...current, entry])
    setBatches((current) =>
      current.map((b) => (b.id === entry.batchId ? { ...b, remainingGrams: b.remainingGrams - entry.grams } : b)),
    )
  }

  const logIdea = () => {
    const next = addPortion({ logs, batches }, { batchId: idea.batch.id, grams: idea.grams, date, time: currentTime() })
    commit(next)
    toast(`Logged ${kcal(next.entry.kcal)} kcal of ${next.entry.name}`)
  }

  return (
    <>
      <PageHeader title="Dashboard" subtitle="Your day at a glance">
        <DayPicker value={date} onChange={selectDate} />
        <Button data-tour="log-meal" onClick={() => openLog()}>
          <Icon name="plus" size={18} />
          Log meal
        </Button>
      </PageHeader>

      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="grid min-w-0 gap-4">
          <Card data-tour="today" className="border-[#bfd9c5] bg-[#e9f4ea] px-[22px]">
            <CardTitle title={relativeDay(date)} />
            <div className="grid justify-items-center gap-6 md:grid-cols-[160px_minmax(0,1fr)] md:items-start md:justify-items-stretch">
              <CalorieRing eaten={eaten} goal={goals.kcal} />
              {hasDetail ? (
                <MacroTiles totals={totals} goals={goals} />
              ) : (
                <p className="text-muted">Only the daily total is kept for this day, so there is no macro breakdown.</p>
              )}
            </div>
          </Card>

          <div className="grid items-start gap-4 huge:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
            <div data-tour="calories" className="min-w-0">
              <CaloriesCard logs={logs} history={history} goal={goals.kcal} selectedDate={date} onSelectDate={selectDate} />
            </div>
            <div data-tour="body" className="min-w-0">
              <BodyProgressCard weights={weights} profile={settings.profile} />
            </div>
          </div>
        </div>

        <Card as="aside" data-tour="today-log" className="flex flex-col gap-5">
          {isToday && <MealIdea meal={meal} idea={idea} kcalLeft={kcalLeft} onLog={logIdea} />}
          <section>
            <CardTitle
              className="mb-2"
              title={`Logged ${isToday ? 'today' : 'that day'}`}
              subtitle={`${plural(entries.length, 'portion')}${entries.length ? ` · ${kcal(totals.kcal)} kcal` : ''}`}
            />
            <DayLog
              entries={entries}
              goal={goals.kcal}
              canEdit={(entry) => batches.some((b) => b.id === entry.batchId)}
              onLog={() => openLog()}
              onEdit={(entry) => setModal({ editing: entry })}
              onRemove={remove}
            />
          </section>
        </Card>
      </div>

      {modal && (
        <LogMealModal
          batches={batches}
          initialBatchId={modal.batchId}
          editing={modal.editing}
          onSubmit={submitLog}
          onClose={() => setModal(null)}
        />
      )}
    </>
  )
}
