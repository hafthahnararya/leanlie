import { findIngredient } from '../data/ingredients'

const EMPTY = { kcal: 0, protein: 0, carbs: 0, fat: 0 }

// Calories always count from raw weight, so a cooked entry is converted back first.
export function rawGrams(item) {
  const ingredient = findIngredient(item.ingredientId)
  if (item.state === 'cooked' && ingredient) return item.grams / ingredient.cookedYield
  return item.grams
}

export function itemNutrition(item) {
  const ingredient = findIngredient(item.ingredientId)
  if (!ingredient) return { ...EMPTY }
  const factor = rawGrams(item) / 100
  return {
    kcal: ingredient.kcal * factor,
    protein: ingredient.protein * factor,
    carbs: ingredient.carbs * factor,
    fat: ingredient.fat * factor,
  }
}

export function addUp(list) {
  return list.reduce(
    (sum, n) => ({
      kcal: sum.kcal + n.kcal,
      protein: sum.protein + n.protein,
      carbs: sum.carbs + n.carbs,
      fat: sum.fat + n.fat,
    }),
    { ...EMPTY },
  )
}

export function recipeTotals(recipe) {
  return addUp(recipe.items.map(itemNutrition))
}

export function recipeRawWeight(recipe) {
  return recipe.items.reduce((sum, item) => sum + rawGrams(item), 0)
}

// Nutrition per 100 g of the finished dish, based on what the pot weighed after cooking.
export function per100g(recipe) {
  const totals = recipeTotals(recipe)
  const cooked = recipe.cookedWeight || 1
  return {
    kcal: (totals.kcal / cooked) * 100,
    protein: (totals.protein / cooked) * 100,
    carbs: (totals.carbs / cooked) * 100,
    fat: (totals.fat / cooked) * 100,
  }
}

export function portionNutrition(per100, grams) {
  const factor = grams / 100
  return {
    kcal: per100.kcal * factor,
    protein: per100.protein * factor,
    carbs: per100.carbs * factor,
    fat: per100.fat * factor,
  }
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

export const MEALS = ['Breakfast', 'Lunch', 'Dinner']
