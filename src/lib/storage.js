const PREFIX = 'leanlie:'

export function load(key, fallback) {
  try {
    const raw = localStorage.getItem(PREFIX + key)
    return raw === null ? fallback : JSON.parse(raw)
  } catch {
    return fallback
  }
}

export function save(key, value) {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value))
  } catch {
  }
}

const KEEP_ON_RESET = ['session', 'accounts', 'last-email'].map((key) => PREFIX + key)

export function clearAll() {
  try {
    Object.keys(localStorage)
      .filter((key) => key.startsWith(PREFIX) && !KEEP_ON_RESET.includes(key))
      .forEach((key) => localStorage.removeItem(key))
  } catch {
  }
}

export function makeId(prefix) {
  return `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`
}
