// Local accounts for the prototype. Everything lives in this browser's localStorage,
// and a copy is written to data/accounts.csv while the dev server runs.
//
// Passwords are never stored as typed: each one is turned into a PBKDF2 hash with its own
// random salt. Sign in hashes what you type the same way and compares the results.
// (Fine for a class prototype. A real app would check passwords on a server.)

import { load, makeId, save } from './storage'

const KEY = 'accounts'
const HASH_ROUNDS = 100_000

export const normalizeEmail = (email) => email.trim().toLowerCase()

export function listAccounts() {
  return load(KEY, [])
}

function saveAccounts(accounts) {
  save(KEY, accounts)
  syncCsvFile(accounts)
}

export function findAccount(email) {
  const wanted = normalizeEmail(email)
  return listAccounts().find((a) => a.email === wanted) ?? null
}

export function getAccount(id) {
  return listAccounts().find((a) => a.id === id) ?? null
}

const toHex = (buffer) => [...new Uint8Array(buffer)].map((b) => b.toString(16).padStart(2, '0')).join('')

async function hashPassword(password, salt) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits'])
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt: new TextEncoder().encode(salt), iterations: HASH_ROUNDS },
    key,
    256,
  )
  return toHex(bits)
}

// Throws Error('EMAIL_TAKEN') if the email already has an account.
export async function createAccount({ name, email, password }) {
  if (findAccount(email)) throw new Error('EMAIL_TAKEN')
  const salt = toHex(crypto.getRandomValues(new Uint8Array(16)))
  const account = {
    id: makeId('acct'),
    name: name.trim(),
    email: normalizeEmail(email),
    provider: 'email',
    salt,
    passwordHash: await hashPassword(password, salt),
    createdAt: new Date().toISOString(),
  }
  saveAccounts([...listAccounts(), account])
  return account
}

// Returns the account when the email and password match, otherwise null.
export async function checkPassword(email, password) {
  const account = findAccount(email)
  if (!account?.passwordHash) return null
  return (await hashPassword(password, account.salt)) === account.passwordHash ? account : null
}

// Merges changes into one account (e.g. onboarding answers, tutorial done) and re-syncs the CSV.
export function updateAccount(id, changes) {
  let updated = null
  const next = listAccounts().map((a) => (a.id === id ? (updated = { ...a, ...changes }) : a))
  saveAccounts(next)
  return updated
}

// Google / Apple are simulated: each provider gets one demo account, made on first use.
const DEMO_SOCIAL = {
  google: { name: 'Google user', email: 'demo.google@leanlie.local' },
  apple: { name: 'Apple user', email: 'demo.apple@leanlie.local' },
}

export function socialAccount(provider) {
  const demo = DEMO_SOCIAL[provider]
  const existing = findAccount(demo.email)
  if (existing) return existing
  const account = {
    id: makeId('acct'),
    name: demo.name,
    email: demo.email,
    provider,
    salt: '',
    passwordHash: '',
    createdAt: new Date().toISOString(),
  }
  saveAccounts([...listAccounts(), account])
  return account
}

// ---- CSV copy ----

// Onboarding answers sit in account.profile; they get their own columns too.
const CSV_COLUMNS = [
  'id', 'name', 'email', 'provider', 'createdAt',
  'goal', 'sex', 'age', 'heightCm', 'weightKg', 'goalWeightKg', 'activity', 'cooking', 'dailyKcal',
  'onboardedAt', 'tutorialDoneAt', 'passwordHash', 'salt',
]

const csvCell = (value) => {
  const text = Array.isArray(value) ? value.join('; ') : String(value ?? '')
  return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
}

export function accountsToCsv(accounts = listAccounts()) {
  const rows = accounts.map((a) => {
    const flat = { ...a, ...a.profile }
    return CSV_COLUMNS.map((c) => csvCell(flat[c])).join(',')
  })
  return [CSV_COLUMNS.join(','), ...rows].join('\r\n') + '\r\n'
}

// While `npm run dev` is running, the dev server saves this to data/accounts.csv (see vite.config.js).
// On a built/deployed site there is no such endpoint, so this quietly does nothing.
function syncCsvFile(accounts) {
  if (!import.meta.env.DEV) return
  fetch('/__dev/accounts-csv', {
    method: 'POST',
    headers: { 'Content-Type': 'text/csv' },
    body: accountsToCsv(accounts),
  }).catch(() => {})
}

// Works anywhere: hands the browser a file to save.
export function downloadAccountsCsv() {
  const url = URL.createObjectURL(new Blob([accountsToCsv()], { type: 'text/csv' }))
  const link = Object.assign(document.createElement('a'), { href: url, download: 'accounts.csv' })
  link.click()
  URL.revokeObjectURL(url)
}
