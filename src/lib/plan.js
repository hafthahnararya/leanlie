// Turns onboarding answers into daily goals.
// Calories: Mifflin-St Jeor resting energy × activity, then adjusted for the goal.
// Macros: protein by body weight, ~27% of calories from fat, the rest from carbs.

import { DEFAULT_GOALS } from '../data/seed'

export const GOALS = [
  { id: 'lose', label: 'Lose weight', adjust: -500 },
  { id: 'maintain', label: 'Maintain weight', adjust: 0 },
  { id: 'gain', label: 'Gain weight', adjust: 300 },
  { id: 'healthier', label: 'Eat healthier', adjust: 0 },
]

export const ACTIVITY = [
  { id: 'sitting', label: 'Mostly sitting', detail: 'Desk job or study, little walking', factor: 1.2 },
  { id: 'light', label: 'Lightly active', detail: 'On your feet sometimes, light exercise 1–3×/week', factor: 1.375 },
  { id: 'active', label: 'Active', detail: 'Exercise 3–5×/week or an active job', factor: 1.55 },
  { id: 'very', label: 'Very active', detail: 'Hard training most days or physical work', factor: 1.725 },
]

const MIN_KCAL = 1200
const round10 = (n) => Math.round(n / 10) * 10

// Returns null when there isn't enough to calculate (the defaults are used instead).
export function dailyCalories({ goal, sex, age, heightCm, weightKg, activity }) {
  if (!age || !heightCm || !weightKg) return null
  const sexOffset = sex === 'male' ? 5 : sex === 'female' ? -161 : -78 // "prefer not to say": the midpoint
  const resting = 10 * weightKg + 6.25 * heightCm - 5 * age + sexOffset
  const factor = ACTIVITY.find((a) => a.id === activity)?.factor ?? 1.375
  const adjust = GOALS.find((g) => g.id === goal)?.adjust ?? 0
  return Math.max(MIN_KCAL, round10(resting * factor + adjust))
}

export function planGoals(profile) {
  const kcal = dailyCalories(profile)
  if (!kcal) return { ...DEFAULT_GOALS }
  const proteinPerKg = profile.goal === 'lose' || profile.goal === 'gain' ? 1.6 : 1.2
  const protein = Math.round(profile.weightKg * proteinPerKg)
  const fat = Math.round((kcal * 0.27) / 9)
  const carbs = Math.max(0, Math.round((kcal - protein * 4 - fat * 9) / 4))
  return { kcal, protein, carbs, fat }
}
