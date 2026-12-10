// Scripted Chef AI. It matches a few keywords and answers with one of your recipes.
// Swap `chefReply` for a real API call later; the page only needs { text, recipeId }.

import { recipeTotals } from '../../lib/nutrition'
import { kcal } from '../../lib/format'

export const LIGHT_SOTO = {
  id: 'soto-ayam-light',
  name: 'Soto Ayam, lighter',
  image: '/food/recipe-01.jpg', // same photo as the Soto Ayam it was made from
  servings: 6,
  potWeight: 900,
  cookedWeight: 2100,
  items: [
    { ingredientId: 'chicken-breast', grams: 600, state: 'raw' },
    { ingredientId: 'potato', grams: 200, state: 'raw' },
    { ingredientId: 'bihun', grams: 80, state: 'raw' },
    { ingredientId: 'egg', grams: 200, state: 'raw' },
    { ingredientId: 'oil', grams: 10, state: 'raw' },
    { ingredientId: 'bumbu', grams: 100, state: 'raw' },
  ],
}

const RULES = [
  {
    match: /lower|less|light|diet|cut|oil|heavy|fewer/,
    reply: (recipes) => {
      const original = recipes.find((r) => r.id === 'soto-ayam')
      const before = original ? recipeTotals(original).kcal : 0
      const after = recipeTotals(LIGHT_SOTO).kcal
      return {
        text: `Swapping skin-on thigh for breast and halving the oil takes the pot from ${kcal(before)} to ${kcal(after)} kcal. That is ${kcal(before / 6)} to ${kcal(after / 6)} kcal per serving, and the broth still tastes like soto.`,
        recipeId: LIGHT_SOTO.id,
        needsRecipe: LIGHT_SOTO,
      }
    },
  },
  {
    match: /tempe|vegetarian|plant|tofu|tahu|side/,
    reply: () => ({
      text: 'Tempe orek is a good make-ahead side. It holds for three days, and a 100 g scoop of the finished dish is easy to eyeball and easy to weigh.',
      recipeId: 'tempe-orek',
    }),
  },
  {
    match: /rice|nasi|carb|staple/,
    reply: () => ({
      text: 'Rice is where raw-versus-cooked mistakes happen most. Enter 300 g raw, weigh the cooked pot (about 820 g here), and every plate is then counted from the cooked weight.',
      recipeId: 'nasi-putih',
    }),
  },
  {
    match: /chicken|ayam|soto|potato|kentang|egg|telur|warm|week/,
    reply: () => ({
      text: 'With chicken thighs, potatoes and eggs, soto ayam is the natural pick. It makes six servings and keeps well for the week. Weigh the finished pot, and each plate is logged from that weight.',
      recipeId: 'soto-ayam',
    }),
  },
]

const FALLBACK = {
  text: 'Tell me what is in your kitchen and how many days you want to cover. For example: “chicken, spinach and rice for 3 days under 600 kcal a plate”. I will turn it into a recipe you can scale and cook.',
}

export function chefReply(message, recipes) {
  const text = message.toLowerCase()
  const rule = RULES.find((r) => r.match.test(text))
  return rule ? rule.reply(recipes) : FALLBACK
}

export const SUGGESTIONS = ['Make it lighter', 'Something with tempe', 'A rice side dish']

export const OPENING_QUESTION = 'I have chicken thighs, potatoes and eggs. Something warm for the whole week, not too heavy.'
