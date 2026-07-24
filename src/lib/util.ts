import type { Unit } from '../types'

export function todayISO(): string {
  const d = new Date()
  const off = d.getTimezoneOffset()
  const local = new Date(d.getTime() - off * 60000)
  return local.toISOString().slice(0, 10)
}

export function isoDaysAgo(n: number): string {
  const d = new Date()
  d.setDate(d.getDate() - n)
  const off = d.getTimezoneOffset()
  const local = new Date(d.getTime() - off * 60000)
  return local.toISOString().slice(0, 10)
}

export function formatDateLabel(iso: string): string {
  const d = new Date(iso + 'T00:00:00')
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
}

export function kgToLb(kg: number): number {
  return kg * 2.20462
}

export function lbToKg(lb: number): number {
  return lb / 2.20462
}

export function displayWeight(kg: number, unit: Unit): number {
  const v = unit === 'kg' ? kg : kgToLb(kg)
  return Math.round(v * 10) / 10
}

export function toKg(value: number, unit: Unit): number {
  return unit === 'kg' ? value : lbToKg(value)
}

export function movingAverage(values: number[], window: number): (number | null)[] {
  return values.map((_, i) => {
    if (i < window - 1) return null
    const slice = values.slice(i - window + 1, i + 1)
    return slice.reduce((a, b) => a + b, 0) / slice.length
  })
}

export function computeStreak(dates: string[]): number {
  if (dates.length === 0) return 0
  const sorted = [...new Set(dates)].sort().reverse()
  let streak = 0
  let cursor = new Date(todayISO() + 'T00:00:00')

  // allow today to be missing (streak counts consecutive prior days + today if logged)
  const set = new Set(sorted)
  const todayStr = todayISO()
  if (!set.has(todayStr)) {
    cursor.setDate(cursor.getDate() - 1)
  }
  while (true) {
    const off = cursor.getTimezoneOffset()
    const local = new Date(cursor.getTime() - off * 60000)
    const iso = local.toISOString().slice(0, 10)
    if (set.has(iso)) {
      streak++
      cursor.setDate(cursor.getDate() - 1)
    } else {
      break
    }
  }
  return streak
}
