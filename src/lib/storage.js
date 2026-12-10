// Thin wrapper around localStorage. Every key is prefixed so "Reset demo data"
// can clear only what this app wrote.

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
    // Storage full or blocked (private mode). The app keeps working in memory.
  }
}

// "Reset demo data" resets recipes, logs and settings, but keeps accounts and who is signed in.
const KEEP_ON_RESET = ['session', 'accounts', 'last-email'].map((key) => PREFIX + key)

export function clearAll() {
  try {
    Object.keys(localStorage)
      .filter((key) => key.startsWith(PREFIX) && !KEEP_ON_RESET.includes(key))
      .forEach((key) => localStorage.removeItem(key))
  } catch {
    // ignore
  }
}

export function makeId(prefix) {
  return `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`
}
