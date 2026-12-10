// Who is signed in, kept in localStorage. It only stores which account is signed in,
// never a password.

import { getAccount } from './accounts'
import { load, save } from './storage'

const KEY = 'session'
const LAST_EMAIL_KEY = 'last-email'

export function currentAccount() {
  const session = load(KEY, null)
  return session ? getAccount(session.accountId) : null
}

export function isSignedIn() {
  return Boolean(currentAccount())
}

export function signIn(account) {
  save(KEY, { accountId: account.id, at: Date.now() })
  if (account.provider === 'email') save(LAST_EMAIL_KEY, account.email)
}

export function signOut() {
  save(KEY, null)
}

// Pre-fills the Sign in form with the last email used on this browser.
export function lastEmail() {
  return load(LAST_EMAIL_KEY, '')
}
