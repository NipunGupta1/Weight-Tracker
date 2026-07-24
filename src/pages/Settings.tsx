import { useState } from 'react'
import { db } from '../db/db'
import { displayWeight, toKg } from '../lib/util'
import type { UserProfile } from '../types'

export default function Settings({ profile, onUpdate }: { profile: UserProfile; onUpdate: (p: UserProfile) => void }) {
  const [form, setForm] = useState({
    unit: profile.unit,
    startingWeight: profile.startingWeightKg != null ? String(displayWeight(profile.startingWeightKg, profile.unit)) : '',
    goalWeight: profile.goalWeightKg != null ? String(displayWeight(profile.goalWeightKg, profile.unit)) : '',
    heightCm: profile.heightCm != null ? String(profile.heightCm) : '',
    calorieTarget: String(profile.calorieTarget),
    proteinTarget: String(profile.proteinTarget),
    carbsTarget: String(profile.carbsTarget),
    fatTarget: String(profile.fatTarget),
  })
  const [savedMsg, setSavedMsg] = useState('')

  async function handleSave() {
    if (!profile.id) return
    const updated: UserProfile = {
      ...profile,
      unit: form.unit,
      startingWeightKg: form.startingWeight ? toKg(parseFloat(form.startingWeight), form.unit) : undefined,
      goalWeightKg: form.goalWeight ? toKg(parseFloat(form.goalWeight), form.unit) : undefined,
      heightCm: form.heightCm ? parseFloat(form.heightCm) : undefined,
      calorieTarget: parseFloat(form.calorieTarget) || 0,
      proteinTarget: parseFloat(form.proteinTarget) || 0,
      carbsTarget: parseFloat(form.carbsTarget) || 0,
      fatTarget: parseFloat(form.fatTarget) || 0,
    }
    await db.profile.update(profile.id, updated)
    onUpdate(updated)
    setSavedMsg('Saved ✓')
    setTimeout(() => setSavedMsg(''), 1400)
  }

  async function handleExport() {
    const weights = await db.weights.toArray()
    const foods = await db.foods.toArray()
    const payload = { profile, weights, foods, exportedAt: new Date().toISOString() }
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `journey-export-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  async function handleExportCSV() {
    const weights = await db.weights.toArray()
    const rows = [['date', 'weight_kg', 'note'], ...weights.map((w) => [w.date, String(w.weightKg), w.note ?? ''])]
    const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `journey-weights-${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  async function handleClear() {
    if (!confirm('This deletes all weight and food entries permanently. Continue?')) return
    await db.weights.clear()
    await db.foods.clear()
    setSavedMsg('All entries cleared')
    setTimeout(() => setSavedMsg(''), 1800)
  }

  const field = (label: string, key: keyof typeof form, opts: { type?: string; step?: string } = {}) => (
    <div>
      <label className="block text-[11px] uppercase tracking-wide mb-1.5" style={{ color: 'var(--color-ink-soft)' }}>
        {label}
      </label>
      <input
        type={opts.type ?? 'number'}
        inputMode="decimal"
        step={opts.step ?? 'any'}
        value={form[key] as string}
        onChange={(e) => setForm({ ...form, [key]: e.target.value })}
        className="w-full rounded-xl border px-4 py-3 text-sm font-mono"
        style={{ borderColor: 'var(--color-line)', backgroundColor: 'var(--color-card)' }}
      />
    </div>
  )

  return (
    <div className="pb-28 pt-6 px-4 max-w-md mx-auto">
      <h1 className="font-display text-3xl mb-5" style={{ color: 'var(--color-ink)' }}>
        Settings
      </h1>

      <section className="rounded-3xl border p-5 mb-4 space-y-4" style={{ borderColor: 'var(--color-line)', backgroundColor: 'var(--color-card)' }}>
        <p className="text-[11px] uppercase tracking-wide" style={{ color: 'var(--color-ink-soft)' }}>
          Units
        </p>
        <div className="flex rounded-full p-1 border" style={{ borderColor: 'var(--color-line)' }}>
          {(['kg', 'lb'] as const).map((u) => (
            <button
              key={u}
              onClick={() => setForm({ ...form, unit: u })}
              className="flex-1 py-2 rounded-full text-sm font-medium uppercase"
              style={{
                backgroundColor: form.unit === u ? 'var(--color-moss)' : 'transparent',
                color: form.unit === u ? 'white' : 'var(--color-ink-soft)',
              }}
            >
              {u}
            </button>
          ))}
        </div>
      </section>

      <section className="rounded-3xl border p-5 mb-4 space-y-4" style={{ borderColor: 'var(--color-line)', backgroundColor: 'var(--color-card)' }}>
        <p className="text-[11px] uppercase tracking-wide" style={{ color: 'var(--color-ink-soft)' }}>
          Profile & goal
        </p>
        <div className="grid grid-cols-2 gap-3">
          {field(`Starting weight (${form.unit})`, 'startingWeight')}
          {field(`Goal weight (${form.unit})`, 'goalWeight')}
        </div>
        {field('Height (cm)', 'heightCm')}
      </section>

      <section className="rounded-3xl border p-5 mb-4 space-y-4" style={{ borderColor: 'var(--color-line)', backgroundColor: 'var(--color-card)' }}>
        <p className="text-[11px] uppercase tracking-wide" style={{ color: 'var(--color-ink-soft)' }}>
          Daily targets
        </p>
        {field('Calories (kcal)', 'calorieTarget')}
        <div className="grid grid-cols-3 gap-3">
          {field('Protein (g)', 'proteinTarget')}
          {field('Carbs (g)', 'carbsTarget')}
          {field('Fat (g)', 'fatTarget')}
        </div>
      </section>

      <button
        onClick={handleSave}
        className="w-full rounded-full py-3.5 text-white font-medium mb-3"
        style={{ backgroundColor: 'var(--color-moss)' }}
      >
        {savedMsg || 'Save changes'}
      </button>

      <section className="rounded-3xl border p-5 space-y-3" style={{ borderColor: 'var(--color-line)', backgroundColor: 'var(--color-card)' }}>
        <p className="text-[11px] uppercase tracking-wide" style={{ color: 'var(--color-ink-soft)' }}>
          Your data
        </p>
        <button onClick={handleExport} className="w-full rounded-xl border py-3 text-sm font-medium" style={{ borderColor: 'var(--color-line)', color: 'var(--color-ink)' }}>
          Export as JSON
        </button>
        <button onClick={handleExportCSV} className="w-full rounded-xl border py-3 text-sm font-medium" style={{ borderColor: 'var(--color-line)', color: 'var(--color-ink)' }}>
          Export weights as CSV
        </button>
        <button onClick={handleClear} className="w-full rounded-xl py-3 text-sm font-medium" style={{ color: 'var(--color-clay)' }}>
          Clear all entries
        </button>
      </section>
      <p className="text-[11px] text-center mt-6" style={{ color: 'var(--color-ink-soft)' }}>
        All data stays on this device. Nothing is sent anywhere.
      </p>
    </div>
  )
}
