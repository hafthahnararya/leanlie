import { Navigate, Outlet } from 'react-router-dom'
import { currentAccount } from '../lib/session'

// Wraps the app's pages: not signed in → Sign in; signed in but new → onboarding first.
export default function RequireSignIn() {
  const account = currentAccount()
  if (!account) return <Navigate to="/signin" replace />
  if (!account.onboardedAt) return <Navigate to="/onboarding" replace />
  return <Outlet />
}
