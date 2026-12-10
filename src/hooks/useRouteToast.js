import { useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { toast } from '../components/Toaster'

// Lets one page hand a toast to the next: navigate(to, { state: { toast: 'Saved' } }).
// Shows it once, then clears the state so Back/refresh doesn't show it again.
// Call it in a component that renders <Toaster /> (the Toaster's listener is ready first).
export default function useRouteToast() {
  const location = useLocation()
  const navigate = useNavigate()

  useEffect(() => {
    const message = location.state?.toast
    if (!message) return
    toast(message)
    navigate(location.pathname + location.search, { replace: true, state: null })
  }, [location, navigate])
}
