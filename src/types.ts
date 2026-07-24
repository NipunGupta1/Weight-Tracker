export type Unit = 'kg' | 'lb'
export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack'

export interface WeightEntry {
  id?: number
  date: string // YYYY-MM-DD
  weightKg: number // always stored in kg, converted for display
  note?: string
  createdAt: number
}

export interface FoodEntry {
  id?: number
  date: string // YYYY-MM-DD
  meal: MealType
  name: string
  calories: number
  protein: number
  carbs: number
  fat: number
  createdAt: number
}

export interface UserProfile {
  id?: number
  startingWeightKg?: number
  goalWeightKg?: number
  heightCm?: number
  unit: Unit
  calorieTarget: number
  proteinTarget: number
  carbsTarget: number
  fatTarget: number
}

export const MEAL_LABELS: Record<MealType, string> = {
  breakfast: 'Breakfast',
  lunch: 'Lunch',
  dinner: 'Dinner',
  snack: 'Snack',
}
