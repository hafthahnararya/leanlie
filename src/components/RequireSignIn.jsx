import { Navigate, Outlet } from 'react-router-dom'
import { isSignedIn } from '../lib/session'

// Wraps the app's pages: anyone not signed in lands on the Sign in page first.
export default function RequireSignIn() {
  return isSignedIn() ? <Outlet /> : <Navigate to="/signin" replace />
}
