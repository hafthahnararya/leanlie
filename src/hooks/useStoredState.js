import { useEffect, useState } from 'react'
import { load, save } from '../lib/storage'

export default function useStoredState(key, fallback) {
  const [value, setValue] = useState(() => load(key, fallback))

  useEffect(() => {
    save(key, value)
  }, [key, value])

  return [value, setValue]
}
