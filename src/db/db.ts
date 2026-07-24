import Dexie, { type EntityTable } from 'dexie'
import type { WeightEntry, FoodEntry, UserProfile } from '../types'

class JourneyDB extends Dexie {
  weights!: EntityTable<WeightEntry, 'id'>
  foods!: EntityTable<FoodEntry, 'id'>
  profile!: EntityTable<UserProfile, 'id'>

  constructor() {
    super('journey-db')
    this.version(1).stores({
      weights: '++id, date, createdAt',
      foods: '++id, date, meal, createdAt',
      profile: '++id',
    })
  }
}

export const db = new JourneyDB()

export const DEFAULT_PROFILE: UserProfile = {
  unit: 'kg',
  calorieTarget: 2000,
  proteinTarget: 120,
  carbsTarget: 220,
  fatTarget: 65,
}

export async function ensureProfile(): Promise<UserProfile> {
  const existing = await db.profile.toCollection().first()
  if (existing) return existing
  const id = await db.profile.add(DEFAULT_PROFILE)
  return { ...DEFAULT_PROFILE, id: id as number }
}
