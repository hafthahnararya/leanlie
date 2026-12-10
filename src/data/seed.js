// Dummy data for the first run. Everything is generated relative to today,
// so the dashboard always looks alive. After the first run, localStorage wins.

import { addDays, today } from '../lib/dates'
import { per100g, portionNutrition } from '../lib/nutrition'
import { load, save } from '../lib/storage'

export const KEYS = {
  recipes: 'recipes',
  batches: 'batches',
  logs: 'logs',
  history: 'history',
  weights: 'weights',
  settings: 'settings',
  chat: 'chat',
  savedDiscover: 'saved-discover',
}

export const PLATES = [
  { id: 'plate', name: 'White plate', grams: 310 },
  { id: 'bowl', name: 'Soup bowl', grams: 260 },
  { id: 'none', name: 'No plate', grams: 0 },
]

export const DEFAULT_GOALS = { kcal: 2000, protein: 110, carbs: 250, fat: 65 }

const DEFAULT_POT = 900

const recipes = [
  {
    id: 'soto-ayam',
    image: '/food/recipe-01.jpg',
    name: 'Soto Ayam',
    servings: 6,
    potWeight: DEFAULT_POT,
    cookedWeight: 2100,
    items: [
      { ingredientId: 'chicken-thigh', grams: 600, state: 'raw' },
      { ingredientId: 'potato', grams: 200, state: 'raw' },
      { ingredientId: 'bihun', grams: 80, state: 'raw' },
      { ingredientId: 'egg', grams: 200, state: 'raw' },
      { ingredientId: 'oil', grams: 20, state: 'raw' },
      { ingredientId: 'bumbu', grams: 100, state: 'raw' },
    ],
  },
  {
    id: 'tempe-orek',
    image: '/food/recipe-02.jpg',
    name: 'Tempe Orek',
    servings: 4,
    potWeight: DEFAULT_POT,
    cookedWeight: 430,
    items: [
      { ingredientId: 'tempe', grams: 400, state: 'raw' },
      { ingredientId: 'kecap', grams: 60, state: 'raw' },
      { ingredientId: 'oil', grams: 25, state: 'raw' },
      { ingredientId: 'bumbu', grams: 60, state: 'raw' },
    ],
  },
  {
    id: 'nasi-putih',
    image: '/food/recipe-03.jpg',
    name: 'Nasi Putih',
    servings: 4,
    potWeight: DEFAULT_POT,
    cookedWeight: 820,
    items: [{ ingredientId: 'rice', grams: 300, state: 'raw' }],
  },
  {
    id: 'sayur-lodeh',
    image: '/food/recipe-04.jpg',
    name: 'Sayur Lodeh',
    servings: 5,
    potWeight: DEFAULT_POT,
    cookedWeight: 1500,
    items: [
      { ingredientId: 'coconut-milk', grams: 200, state: 'raw' },
      { ingredientId: 'carrot', grams: 150, state: 'raw' },
      { ingredientId: 'tofu', grams: 200, state: 'raw' },
      { ingredientId: 'tempe', grams: 150, state: 'raw' },
      { ingredientId: 'bumbu', grams: 80, state: 'raw' },
    ],
  },
  {
    id: 'ayam-bakar',
    image: '/food/discover-06.jpg',
    name: 'Ayam Bakar Madu',
    servings: 4,
    potWeight: DEFAULT_POT,
    cookedWeight: 640,
    items: [
      { ingredientId: 'chicken-thigh', grams: 800, state: 'raw' },
      { ingredientId: 'kecap', grams: 50, state: 'raw' },
      { ingredientId: 'bumbu', grams: 60, state: 'raw' },
      { ingredientId: 'oil', grams: 15, state: 'raw' },
    ],
  },
  {
    id: 'sayur-bening',
    image: '/food/discover-05.jpg',
    name: 'Sayur Bening Bayam',
    servings: 4,
    potWeight: DEFAULT_POT,
    cookedWeight: 1400,
    items: [
      { ingredientId: 'bayam', grams: 250, state: 'raw' },
      { ingredientId: 'carrot', grams: 100, state: 'raw' },
      { ingredientId: 'bumbu', grams: 30, state: 'raw' },
    ],
  },
  {
    id: 'nasi-goreng',
    image: '/food/discover-01.jpg',
    name: 'Nasi Goreng Kampung',
    servings: 3,
    potWeight: DEFAULT_POT,
    cookedWeight: 820,
    items: [
      { ingredientId: 'rice', grams: 250, state: 'raw' },
      { ingredientId: 'egg', grams: 100, state: 'raw' },
      { ingredientId: 'kecap', grams: 30, state: 'raw' },
      { ingredientId: 'oil', grams: 25, state: 'raw' },
      { ingredientId: 'bumbu', grams: 40, state: 'raw' },
    ],
  },
  {
    id: 'tahu-tumis',
    image: '/food/discover-11.jpg',
    name: 'Tumis Tahu Sayur',
    servings: 3,
    potWeight: DEFAULT_POT,
    cookedWeight: 560,
    items: [
      { ingredientId: 'tofu', grams: 300, state: 'raw' },
      { ingredientId: 'carrot', grams: 120, state: 'raw' },
      { ingredientId: 'kangkung', grams: 150, state: 'raw' },
      { ingredientId: 'kecap', grams: 30, state: 'raw' },
      { ingredientId: 'oil', grams: 20, state: 'raw' },
    ],
  },
  {
    id: 'telur-dadar',
    image: '/food/discover-12.jpg',
    name: 'Telur Dadar Sayur',
    servings: 2,
    potWeight: DEFAULT_POT,
    cookedWeight: 380,
    items: [
      { ingredientId: 'egg', grams: 300, state: 'raw' },
      { ingredientId: 'carrot', grams: 50, state: 'raw' },
      { ingredientId: 'bayam', grams: 50, state: 'raw' },
      { ingredientId: 'oil', grams: 10, state: 'raw' },
    ],
  },
  {
    id: 'tempe-bacem',
    image: '/food/discover-04.jpg',
    name: 'Tempe Bacem',
    servings: 4,
    potWeight: DEFAULT_POT,
    cookedWeight: 480,
    items: [
      { ingredientId: 'tempe', grams: 400, state: 'raw' },
      { ingredientId: 'kecap', grams: 70, state: 'raw' },
      { ingredientId: 'bumbu', grams: 50, state: 'raw' },
      { ingredientId: 'oil', grams: 20, state: 'raw' },
    ],
  },
]

function makeBatch(id, recipeId, cookedOn, eatenBefore = 0) {
  const recipe = recipes.find((r) => r.id === recipeId)
  return {
    id,
    recipeId,
    name: recipe.name,
    servings: recipe.servings,
    cookedOn,
    totalGrams: recipe.cookedWeight,
    remainingGrams: recipe.cookedWeight - eatenBefore,
    per100: per100g(recipe),
    image: recipe.image,
    photo: null,
  }
}

function createSeed() {
  const day0 = today()
  const day1 = addDays(day0, -1)

  const batches = [
    makeBatch('batch-1', 'soto-ayam', addDays(day0, -2), 0),
    makeBatch('batch-2', 'tempe-orek', day1, 0),
    makeBatch('batch-3', 'nasi-putih', day0, 0),
    makeBatch('batch-4', 'sayur-lodeh', addDays(day0, -3), 500),
    // A few dishes per day, like a real week of home cooking.
    makeBatch('batch-5', 'ayam-bakar', day0, 160),
    makeBatch('batch-6', 'sayur-bening', day0, 0),
    makeBatch('batch-7', 'nasi-goreng', day1, 300),
    makeBatch('batch-8', 'tahu-tumis', day1, 180),
    makeBatch('batch-9', 'telur-dadar', addDays(day0, -2), 190),
    makeBatch('batch-10', 'tempe-bacem', addDays(day0, -3), 300),
  ]

  let seq = 0
  const logs = []
  const logFrom = (batchId, grams, date, time) => {
    const batch = batches.find((b) => b.id === batchId)
    batch.remainingGrams -= grams
    logs.push({ id: `log-${++seq}`, date, time, batchId, name: batch.name, grams, ...portionNutrition(batch.per100, grams) })
  }

  logFrom('batch-3', 200, day0, '07:35')
  logFrom('batch-2', 90, day0, '07:35')
  logFrom('batch-1', 450, day0, '12:40')

  logFrom('batch-2', 80, day1, '07:50')
  logFrom('batch-1', 500, day1, '12:55')
  logs.push({ id: `log-${++seq}`, date: day1, time: '16:30', batchId: null, name: 'Pisang goreng', grams: 90, kcal: 246, protein: 2, carbs: 48, fat: 12 })
  logFrom('batch-1', 396, day1, '19:40')
  logFrom('batch-4', 300, day1, '19:40')

  // Older days only keep a daily calorie total.
  const history = {}
  for (let k = 2; k <= 45; k++) {
    history[addDays(day0, -k)] = Math.round(1930 + 240 * Math.sin(k * 1.7) + 130 * Math.cos(k * 0.9))
  }

  // About 12 weeks of weigh-ins, trending down with a little day-to-day noise.
  const weeklyWeight = [76.9, 76.6, 76.0, 75.6, 75.1, 74.6, 74.2, 73.8, 73.1, 72.9, 72.2, 71.8, 71.4]
  const weeklyFat = [26.4, 26.1, 25.8, 25.5, 25.2, 24.9, 24.5, 24.2, 23.9, 23.7, 23.4, 23.2, 23.1]
  const weights = Array.from({ length: 85 }, (_, i) => {
    const week = Math.min(11, Math.floor(i / 7))
    const t = i / 7 - week
    const lerp = (arr) => arr[week] + (arr[week + 1] - arr[week]) * t
    const noise = i % 7 === 0 || i === 84 ? 0 : Math.sin(i * 2.3) * 0.14
    return {
      date: addDays(day0, i - 84),
      weight: Math.round((lerp(weeklyWeight) + noise) * 10) / 10,
      bodyFat: Math.round((lerp(weeklyFat) + noise * 0.6) * 10) / 10,
    }
  })

  const settings = {
    goals: { ...DEFAULT_GOALS },
    profile: { name: 'Nadia', heightCm: 165, goalWeight: 68 },
    reminders: { meals: true, weekly: false, times: { breakfast: '08:00', lunch: '12:30', dinner: '19:00' } },
  }

  return { recipes, batches, logs, history, weights, settings, chat: [], savedDiscover: {} }
}

export const SEED = createSeed()

// Demo data saved before more dishes were added keeps winning over SEED, so
// browsers that already opened the app would never see them. Once per browser,
// add the dishes that are new in this version; the user's own batches and
// anything they discarded on purpose stay as they are.
const SEED_VERSION = 2
const ADDED_IN_V2 = {
  recipes: ['ayam-bakar', 'sayur-bening', 'nasi-goreng', 'tahu-tumis', 'telur-dadar', 'tempe-bacem'],
  batches: ['batch-5', 'batch-6', 'batch-7', 'batch-8', 'batch-9', 'batch-10'],
}

export function upgradeSavedDemo() {
  if (load('seed-version', 1) >= SEED_VERSION) return
  for (const key of ['recipes', 'batches']) {
    const saved = load(KEYS[key], null)
    if (!Array.isArray(saved)) continue
    const have = new Set(saved.map((item) => item.id))
    const missing = SEED[key].filter((item) => ADDED_IN_V2[key].includes(item.id) && !have.has(item.id))
    if (missing.length) save(KEYS[key], [...saved, ...missing])
  }
  save('seed-version', SEED_VERSION)
}
