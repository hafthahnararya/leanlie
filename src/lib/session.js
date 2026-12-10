// Prototype sign-in state. There is no server: "signed in" is just a flag in localStorage,
// and passwords are never stored.

import { load, save } from './storage'

const KEY = 'session'

export function isSignedIn() {
  return Boolean(load(KEY, null))
}

// provider: 'email' | 'google' | 'apple'
export function signIn(provider = 'email') {
  save(KEY, { provider, at: Date.now() })
}

export function signOut() {
  save(KEY, null)
}
