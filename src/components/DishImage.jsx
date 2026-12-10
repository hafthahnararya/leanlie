import { useState } from 'react'
import { dishArt } from '../lib/dishArt'

export default function DishImage({ src, name, alt = '', ...props }) {
  const [broken, setBroken] = useState(null)
  const useArt = !src || broken === src

  return <img src={useArt ? dishArt(name) : src} alt={alt} onError={() => setBroken(src)} {...props} />
}
