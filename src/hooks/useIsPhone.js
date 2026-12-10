import { useSyncExternalStore } from 'react'

// Matches Tailwind's md breakpoint: below 768px we lay things out for a phone.
const query = '(max-width: 767.98px)'

const subscribe = (onChange) => {
  const list = window.matchMedia(query)
  list.addEventListener('change', onChange)
  return () => list.removeEventListener('change', onChange)
}

export default function useIsPhone() {
  return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches)
}
