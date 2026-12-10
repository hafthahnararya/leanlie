import { getAccount } from './accounts'
import { load, save } from './storage'

export function currentAccount() {
  const session = load('session', null)
  return session ? getAccount(session.accountId) : null
}

export function signIn(account) {
  save('session', { accountId: account.id })
  if (account.provider === 'email') save('last-email', account.email)
}

export function signOut() {
  save('session', null)
}

export function lastEmail() {
  return load('last-email', '')
}
