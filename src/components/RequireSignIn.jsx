import { Navigate, Outlet } from 'react-router-dom'
import { currentAccount } from '../lib/session'

export default function RequireSignIn() {
  const account = currentAccount()
  if (!account) return <Navigate to="/signin" replace />
  if (!account.onboardedAt) return <Navigate to="/onboarding" replace />
  return <Outlet />
}
