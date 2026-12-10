import { findIngredient } from '../data/ingredients'

export const MEALS = ['Breakfast', 'Lunch', 'Dinner']

export function scale(n, factor) {
  return {
    kcal: n.kcal * factor,
    protein: n.protein * factor,
    carbs: n.carbs * factor,
    fat: n.fat * factor,
  }
}

export function rawGrams(item) {
  const ingredient = findIngredient(item.ingredientId)
  if (item.state === 'cooked' && ingredient) return item.grams / ingredient.cookedYield
  return item.grams
}

export function itemNutrition(item) {
  const ingredient = findIngredient(item.ingredientId)
  if (!ingredient) return { kcal: 0, protein: 0, carbs: 0, fat: 0 }
  return scale(ingredient, rawGrams(item) / 100)
}

export function addUp(list) {
  return list.reduce(
    (sum, n) => ({
      kcal: sum.kcal + n.kcal,
      protein: sum.protein + n.protein,
      carbs: sum.carbs + n.carbs,
      fat: sum.fat + n.fat,
    }),
    { kcal: 0, protein: 0, carbs: 0, fat: 0 },
  )
}

export function recipeTotals(recipe) {
  return addUp(recipe.items.map(itemNutrition))
}

export function recipeRawWeight(recipe) {
  return recipe.items.reduce((sum, item) => sum + rawGrams(item), 0)
}

export function per100g(recipe) {
  return scale(recipeTotals(recipe), 100 / (recipe.cookedWeight || 1))
}

export function portionNutrition(per100, grams) {
  return scale(per100, grams / 100)
}

export function macroCalories({ protein, carbs, fat }) {
  return { protein: protein * 4, carbs: carbs * 4, fat: fat * 9 }
}

export function mealOf(time) {
  const hour = Number(time.slice(0, 2))
  if (hour < 11) return 'Breakfast'
  if (hour < 16) return 'Lunch'
  return 'Dinner'
}
