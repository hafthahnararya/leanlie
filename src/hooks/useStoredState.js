import { useEffect, useState } from 'react'
import { load, save } from '../lib/storage'

// useState that reads its first value from localStorage and writes back on every change.
// Pages unmount when the route changes, so each page always starts from the latest saved data.
export default function useStoredState(key, fallback) {
  const [value, setValue] = useState(() => load(key, fallback))

  useEffect(() => {
    save(key, value)
  }, [key, value])

  return [value, setValue]
}
