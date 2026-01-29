import { Meal } from '../../interfaces/meals/meal.js'

export function getBestDietSequence(meals: Meal[]): number {
  const sortedMeals = [...meals].sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime(),
  )

  let current = 0
  let best = 0

  for (const meal of sortedMeals) {
    if (meal.isOnDiet) {
      current++
      best = Math.max(best, current)
    } else {
      current = 0
    }
  }

  return best
}
