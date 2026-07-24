import { useEffect, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db/db'
import { computeStreak, displayWeight, todayISO, toKg } from '../lib/util'
import type { MealType, UserProfile } from '../types'
import { MEAL_LABELS } from '../types'

const MEALS: MealType[] = ['breakfast', 'lunch', 'dinner', 'snack']

export default function LogPage({ profile, mode, setMode }: { profile: UserProfile; mode: 'weight' | 'food'; setMode: (m: 'weight' | 'food') => void }) {
  return (
    <div className="pb-28 pt-6 px-4 max-w-md mx-auto">
      <h1 className="font-display text-3xl mb-4" style={{ color: 'var(--color-ink)' }}>
        Log
      </h1>
      <div
        className="flex rounded-full p-1 mb-6 border"
        style={{ borderColor: 'var(--color-line)', backgroundColor: 'var(--color-card)' }}
      >
        {(['weight', 'food'] as const).map((m) => (
          <button
            key={m}
            onClick={() => setMode(m)}
            className="flex-1 py-2 rounded-full text-sm font-medium capitalize transition-colors"
            style={{
              backgroundColor: mode === m ? 'var(--color-moss)' : 'transparent',
              color: mode === m ? 'white' : 'var(--color-ink-soft)',
            }}
          >
            {m}
          </button>
        ))}
      </div>
      {mode === 'weight' ? <WeightForm profile={profile} /> : <FoodForm />}
    </div>
  )
}

function WeightForm({ profile }: { profile: UserProfile }) {
  const [date, setDate] = useState(todayISO())
  const [value, setValue] = useState('')
  const [note, setNote] = useState('')
  const [saved, setSaved] = useState(false)

  const allWeights = useLiveQuery(() => db.weights.toArray()) ?? []
  const streak = computeStreak(allWeights.map((w) => w.date))

  const existingToday = useLiveQuery(() => db.weights.where('date').equals(date).first(), [date])

  useEffect(() => {
    if (existingToday) {
      setValue(String(displayWeight(existingToday.weightKg, profile.unit)))
      setNote(existingToday.note ?? '')
    } else {
      setValue('')
      setNote('')
    }
  }, [existingToday, profile.unit])

  async function handleSave() {
    const num = parseFloat(value)
    if (!num || num <= 0) return
    const weightKg = toKg(num, profile.unit)
    if (existingToday?.id) {
      await db.weights.update(existingToday.id, { weightKg, note: note || undefined })
    } else {
      await db.weights.add({ date, weightKg, note: note || undefined, createdAt: Date.now() })
    }
    setSaved(true)
    setTimeout(() => setSaved(false), 1400)
  }

  return (
    <div className="space-y-5">
      {streak > 0 && (
        <div
          className="rounded-2xl border px-4 py-2.5 text-sm flex items-center gap-2"
          style={{ borderColor: 'var(--color-line)', backgroundColor: 'var(--color-amber-soft)', color: 'var(--color-moss-deep)' }}
        >
          <span className="font-mono font-semibold">{streak}</span>
          <span>day logging streak</span>
        </div>
      )}

      <div>
        <label className="block text-[11px] uppercase tracking-wide mb-1.5" style={{ color: 'var(--color-ink-soft)' }}>
          Date
        </label>
        <input
          type="date"
          value={date}
          max={todayISO()}
          onChange={(e) => setDate(e.target.value)}
          className="w-full rounded-xl border px-4 py-3 text-sm font-mono"
          style={{ borderColor: 'var(--color-line)', backgroundColor: 'var(--color-card)' }}
        />
      </div>

      <div>
        <label className="block text-[11px] uppercase tracking-wide mb-1.5" style={{ color: 'var(--color-ink-soft)' }}>
          Weight ({profile.unit})
        </label>
        <input
          type="number"
          inputMode="decimal"
          step="0.1"
          autoFocus
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="0.0"
          className="w-full rounded-xl border px-4 py-4 text-3xl font-mono"
          style={{ borderColor: 'var(--color-line)', backgroundColor: 'var(--color-card)' }}
        />
      </div>

      <div>
        <label className="block text-[11px] uppercase tracking-wide mb-1.5" style={{ color: 'var(--color-ink-soft)' }}>
          Note (optional)
        </label>
        <input
          type="text"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="How are you feeling?"
          className="w-full rounded-xl border px-4 py-3 text-sm"
          style={{ borderColor: 'var(--color-line)', backgroundColor: 'var(--color-card)' }}
        />
      </div>

      <button
        onClick={handleSave}
        disabled={!value}
        className="w-full rounded-full py-3.5 text-white font-medium disabled:opacity-40"
        style={{ backgroundColor: 'var(--color-moss)' }}
      >
        {saved ? 'Saved ✓' : existingToday ? 'Update entry' : 'Save entry'}
      </button>
    </div>
  )
}

function FoodForm() {
  const [meal, setMeal] = useState<MealType>('breakfast')
  const [name, setName] = useState('')
  const [calories, setCalories] = useState('')
  const [protein, setProtein] = useState('')
  const [carbs, setCarbs] = useState('')
  const [fat, setFat] = useState('')
  const [saved, setSaved] = useState(false)

  async function handleSave() {
    if (!name.trim() || !calories) return
    await db.foods.add({
      date: todayISO(),
      meal,
      name: name.trim(),
      calories: parseFloat(calories) || 0,
      protein: parseFloat(protein) || 0,
      carbs: parseFloat(carbs) || 0,
      fat: parseFloat(fat) || 0,
      createdAt: Date.now(),
    })
    setName('')
    setCalories('')
    setProtein('')
    setCarbs('')
    setFat('')
    setSaved(true)
    setTimeout(() => setSaved(false), 1400)
  }

  return (
    <div className="space-y-5">
      <div>
        <label className="block text-[11px] uppercase tracking-wide mb-1.5" style={{ color: 'var(--color-ink-soft)' }}>
          Meal
        </label>
        <div className="grid grid-cols-4 gap-2">
          {MEALS.map((m) => (
            <button
              key={m}
              onClick={() => setMeal(m)}
              className="rounded-xl border py-2.5 text-xs font-medium"
              style={{
                borderColor: 'var(--color-line)',
                backgroundColor: meal === m ? 'var(--color-moss)' : 'var(--color-card)',
                color: meal === m ? 'white' : 'var(--color-ink-soft)',
              }}
            >
              {MEAL_LABELS[m]}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-[11px] uppercase tracking-wide mb-1.5" style={{ color: 'var(--color-ink-soft)' }}>
          Food
        </label>
        <input
          type="text"
          autoFocus
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Grilled chicken bowl"
          className="w-full rounded-xl border px-4 py-3 text-sm"
          style={{ borderColor: 'var(--color-line)', backgroundColor: 'var(--color-card)' }}
        />
      </div>

      <div>
        <label className="block text-[11px] uppercase tracking-wide mb-1.5" style={{ color: 'var(--color-ink-soft)' }}>
          Calories
        </label>
        <input
          type="number"
          inputMode="numeric"
          value={calories}
          onChange={(e) => setCalories(e.target.value)}
          placeholder="0"
          className="w-full rounded-xl border px-4 py-4 text-3xl font-mono"
          style={{ borderColor: 'var(--color-line)', backgroundColor: 'var(--color-card)' }}
        />
      </div>

      <div className="grid grid-cols-3 gap-3">
        {[
          { label: 'Protein g', value: protein, set: setProtein },
          { label: 'Carbs g', value: carbs, set: setCarbs },
          { label: 'Fat g', value: fat, set: setFat },
        ].map((f) => (
          <div key={f.label}>
            <label className="block text-[11px] uppercase tracking-wide mb-1.5" style={{ color: 'var(--color-ink-soft)' }}>
              {f.label}
            </label>
            <input
              type="number"
              inputMode="numeric"
              value={f.value}
              onChange={(e) => f.set(e.target.value)}
              placeholder="0"
              className="w-full rounded-xl border px-3 py-2.5 text-sm font-mono"
              style={{ borderColor: 'var(--color-line)', backgroundColor: 'var(--color-card)' }}
            />
          </div>
        ))}
      </div>

      <button
        onClick={handleSave}
        disabled={!name.trim() || !calories}
        className="w-full rounded-full py-3.5 text-white font-medium disabled:opacity-40"
        style={{ backgroundColor: 'var(--color-moss)' }}
      >
        {saved ? 'Added ✓' : 'Add to today'}
      </button>
    </div>
  )
}
