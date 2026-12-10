import { load, makeId, save } from './storage'

const KEY = 'accounts'

export function listAccounts() {
  return load(KEY, [])
}

export function findAccount(email) {
  return listAccounts().find((a) => a.email === email.trim().toLowerCase())
}

export function getAccount(id) {
  return listAccounts().find((a) => a.id === id)
}

export function createAccount({ name, email, password }) {
  const account = {
    id: makeId('acct'),
    name: name.trim(),
    email: email.trim().toLowerCase(),
    password,
    provider: 'email',
    createdAt: new Date().toISOString(),
  }
  save(KEY, [...listAccounts(), account])
  return account
}

export function initials(account) {
  const words = (account?.name || '').trim().split(/\s+/).filter(Boolean)
  if (words.length) return words.slice(0, 2).map((w) => w[0]).join('').toUpperCase()
  return (account?.email?.[0] || '?').toUpperCase()
}

export function checkPassword(email, password) {
  const account = findAccount(email)
  return account && account.password === password ? account : null
}

export function updateAccount(id, changes) {
  save(KEY, listAccounts().map((a) => (a.id === id ? { ...a, ...changes } : a)))
}

export function socialAccount(provider) {
  const email = `demo.${provider}@leanlie.local`
  const existing = findAccount(email)
  if (existing) return existing

  const account = {
    id: makeId('acct'),
    name: provider === 'google' ? 'Google user' : 'Apple user',
    email,
    provider,
    createdAt: new Date().toISOString(),
  }
  save(KEY, [...listAccounts(), account])
  return account
}

export function downloadAccountsCsv() {
  const columns = ['name', 'email', 'password', 'provider', 'createdAt', 'goal', 'sex', 'age', 'heightCm', 'weightKg', 'activity', 'dailyKcal']
  const rows = listAccounts().map((a) => {
    const data = { ...a, ...a.profile }
    return columns.map((c) => `"${String(data[c] ?? '').replaceAll('"', '""')}"`).join(',')
  })
  const csv = [columns.join(','), ...rows].join('\n')

  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }))
  link.download = 'accounts.csv'
  link.click()
}
