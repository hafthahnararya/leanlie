// Dates are stored as "YYYY-MM-DD" strings in local time, so they sort and compare as text.

export function toISODate(date) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function fromISODate(iso) {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export function today() {
  return toISODate(new Date())
}

export function addDays(iso, days) {
  const date = fromISODate(iso)
  date.setDate(date.getDate() + days)
  return toISODate(date)
}

export function daysBetween(fromIso, toIso) {
  return Math.round((fromISODate(toIso) - fromISODate(fromIso)) / 86_400_000)
}

export function lastNDays(n, endIso = today()) {
  return Array.from({ length: n }, (_, i) => addDays(endIso, i - (n - 1)))
}

export function formatLong(iso) {
  return fromISODate(iso).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })
}

export function formatShort(iso) {
  return fromISODate(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
}

export function weekday(iso) {
  return fromISODate(iso).toLocaleDateString('en-GB', { weekday: 'short' })
}

export function relativeDay(iso) {
  const diff = daysBetween(iso, today())
  if (diff === 0) return 'Today'
  if (diff === 1) return 'Yesterday'
  return formatLong(iso)
}

export function currentTime() {
  return new Date().toTimeString().slice(0, 5)
}
