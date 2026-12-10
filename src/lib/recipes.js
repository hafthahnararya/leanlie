import { makeId } from './storage'

export function newRecipe(name = 'Untitled recipe', servings = 4, image = null) {
  return { id: makeId('recipe'), name, servings, image, potWeight: 900, cookedWeight: 0, items: [] }
}
