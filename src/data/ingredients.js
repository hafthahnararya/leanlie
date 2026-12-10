// Per 100 g, raw. `cookedYield` is cooked weight divided by raw weight,
// used to convert a cooked weight back to raw (rice roughly triples, chicken loses water).
// Dummy values for the prototype, not checked against TKPI or USDA.

export const INGREDIENTS = [
  { id: 'chicken-thigh', name: 'Chicken thigh, skin-on', kcal: 211, protein: 17.3, carbs: 0, fat: 15.3, cookedYield: 0.72 },
  { id: 'chicken-breast', name: 'Chicken breast', kcal: 120, protein: 22.5, carbs: 0, fat: 2.6, cookedYield: 0.72 },
  { id: 'potato', name: 'Potato', kcal: 77, protein: 2, carbs: 17, fat: 0.1, cookedYield: 1 },
  { id: 'bihun', name: 'Rice vermicelli (bihun), dry', kcal: 360, protein: 6, carbs: 83, fat: 0.1, cookedYield: 2.5 },
  { id: 'egg', name: 'Egg', kcal: 143, protein: 12.6, carbs: 0.7, fat: 9.5, cookedYield: 1 },
  { id: 'oil', name: 'Cooking oil', kcal: 884, protein: 0, carbs: 0, fat: 100, cookedYield: 1 },
  { id: 'bumbu', name: 'Bumbu paste (shallot, garlic, turmeric)', kcal: 90, protein: 2, carbs: 12, fat: 4, cookedYield: 1 },
  { id: 'tempe', name: 'Tempe', kcal: 192, protein: 20, carbs: 9, fat: 11, cookedYield: 1 },
  { id: 'kecap', name: 'Kecap manis', kcal: 170, protein: 1.5, carbs: 40, fat: 0, cookedYield: 1 },
  { id: 'rice', name: 'White rice, raw', kcal: 360, protein: 7, carbs: 79, fat: 0.6, cookedYield: 2.7 },
  { id: 'bayam', name: 'Spinach (bayam)', kcal: 23, protein: 2.9, carbs: 3.6, fat: 0.4, cookedYield: 0.6 },
  { id: 'tofu', name: 'Tofu, firm', kcal: 76, protein: 8, carbs: 1.9, fat: 4.8, cookedYield: 1 },
  { id: 'kangkung', name: 'Water spinach (kangkung)', kcal: 19, protein: 2.6, carbs: 3.1, fat: 0.2, cookedYield: 0.7 },
  { id: 'carrot', name: 'Carrot', kcal: 41, protein: 0.9, carbs: 10, fat: 0.2, cookedYield: 1 },
  { id: 'coconut-milk', name: 'Coconut milk', kcal: 230, protein: 2.3, carbs: 6, fat: 24, cookedYield: 1 },
  { id: 'beef', name: 'Beef, lean', kcal: 176, protein: 26, carbs: 0, fat: 8, cookedYield: 0.7 },
]

export const QUICK_ADD = ['tempe', 'bayam', 'tofu', 'rice']

export function findIngredient(id) {
  return INGREDIENTS.find((item) => item.id === id)
}

export function searchIngredients(query) {
  const q = query.trim().toLowerCase()
  if (!q) return []
  return INGREDIENTS.filter((item) => item.name.toLowerCase().includes(q)).slice(0, 6)
}
