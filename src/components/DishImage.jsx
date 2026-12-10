import { useState } from 'react'
import { dishArt } from '../lib/dishArt'

// `src` comes from the data (recipe.image, batch.photo || batch.image, discover item.image).
// No src, or the file isn't in public/food/ yet → the drawn illustration for that dish name.
export default function DishImage({ src, name, alt = '', ...props }) {
  const [broken, setBroken] = useState(null)
  const useArt = !src || broken === src

  return <img src={useArt ? dishArt(name) : src} alt={alt} onError={() => setBroken(src)} {...props} />
}
