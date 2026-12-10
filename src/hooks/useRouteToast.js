import { useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { toast } from '../components/Toaster'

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
