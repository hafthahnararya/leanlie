// Pure helpers for logging portions. Each returns new arrays; the caller saves them.

import { makeId } from './storage'
import { portionNutrition, addUp } from './nutrition'

export function addPortion({ logs, batches }, { batchId, grams, date, time }) {
  const batch = batches.find((b) => b.id === batchId)
  const entry = { id: makeId('log'), date, time, batchId, name: batch.name, grams, ...portionNutrition(batch.per100, grams) }
  return {
    logs: [...logs, entry],
    batches: batches.map((b) => (b.id === batchId ? { ...b, remainingGrams: b.remainingGrams - grams } : b)),
    entry,
  }
}

export function editPortion({ logs, batches }, logId, { grams, time }) {
  const old = logs.find((l) => l.id === logId)
  const batch = batches.find((b) => b.id === old.batchId)
  return {
    logs: logs.map((l) => (l.id === logId ? { ...l, grams, time, ...portionNutrition(batch.per100, grams) } : l)),
    batches: batches.map((b) => (b.id === batch.id ? { ...b, remainingGrams: b.remainingGrams + old.grams - grams } : b)),
  }
}

export function removePortion({ logs, batches }, logId) {
  const old = logs.find((l) => l.id === logId)
  return {
    logs: logs.filter((l) => l.id !== logId),
    batches: batches.map((b) =>
      b.id === old.batchId ? { ...b, remainingGrams: Math.min(b.totalGrams, b.remainingGrams + old.grams) } : b,
    ),
  }
}

export function logsOn(logs, date) {
  return logs.filter((l) => l.date === date).sort((a, b) => a.time.localeCompare(b.time))
}

export function dayTotals(logs, date) {
  return addUp(logsOn(logs, date))
}

// Logged days use the real entries; older days fall back to the stored daily total.
export function caloriesOn(logs, history, date) {
  const entries = logsOn(logs, date)
  if (entries.length) return addUp(entries).kcal
  return history[date] ?? 0
}
