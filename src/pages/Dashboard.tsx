import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db/db'
import { displayWeight, isoDaysAgo, movingAverage, todayISO } from '../lib/util'
import StatCard from '../components/StatCard'
import ProgressRing from '../components/ProgressRing'
import TrailChart from '../components/TrailChart'
import type { UserProfile } from '../types'

export default function Dashboard({
  profile,
  onQuickAdd,
}: {
  profile: UserProfile
  onQuickAdd: (mode: 'weight' | 'food') => void
}) {
  const today = todayISO()

  const todaysFood = useLiveQuery(() => db.foods.where('date').equals(today).toArray(), [today]) ?? []
  const recentWeights = useLiveQuery(
    () => db.weights.where('date').aboveOrEqual(isoDaysAgo(13)).sortBy('date'),
    [today]
  ) ?? []
  const latestWeight = useLiveQuery(() => db.weights.orderBy('date').last(), [today])

  const totals = todaysFood.reduce(
    (acc, f) => ({
      calories: acc.calories + f.calories,
      protein: acc.protein + f.protein,
      carbs: acc.carbs + f.carbs,
      fat: acc.fat + f.fat,
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0 }
  )

  const weightValues = recentWeights.map((w) => w.weightKg)
  const avgSeries = movingAverage(weightValues, Math.min(7, weightValues.length || 1))
  const chartData = recentWeights.map((w, i) => ({
    date: w.date,
    weight: displayWeight(w.weightKg, profile.unit),
    avg: avgSeries[i] != null ? displayWeight(avgSeries[i] as number, profile.unit) : null,
  }))

  const goalDisplay = profile.goalWeightKg != null ? displayWeight(profile.goalWeightKg, profile.unit) : undefined
  const currentDisplay = latestWeight ? displayWeight(latestWeight.weightKg, profile.unit) : null
  const delta =
    currentDisplay != null && goalDisplay != null ? Math.round((currentDisplay - goalDisplay) * 10) / 10 : null

  return (
    <div className="pb-28 pt-6 px-4 max-w-md mx-auto">
      <header className="mb-5">
        <p className="text-xs font-mono uppercase tracking-widest" style={{ color: 'var(--color-moss)' }}>
          {new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}
        </p>
        <h1 className="font-display text-3xl mt-0.5" style={{ color: 'var(--color-ink)' }}>
          Your journey
        </h1>
      </header>

      {/* Weight summary */}
      <section
        className="contour-bg rounded-3xl border p-5 mb-4"
        style={{ borderColor: 'var(--color-line)', backgroundColor: 'var(--color-card)' }}
      >
        <div className="flex items-start justify-between">
          <div>
            <p className="text-[11px] uppercase tracking-wide" style={{ color: 'var(--color-ink-soft)' }}>
              Current weight
            </p>
            {currentDisplay != null ? (
              <p className="font-mono text-4xl mt-1" style={{ color: 'var(--color-ink)' }}>
                {currentDisplay}
                <span className="text-base ml-1" style={{ color: 'var(--color-ink-soft)' }}>
                  {profile.unit}
                </span>
              </p>
            ) : (
              <p className="text-sm mt-2 max-w-[16rem]" style={{ color: 'var(--color-ink-soft)' }}>
                No entries yet — log your first weigh-in to start the trail.
              </p>
            )}
            {delta != null && (
              <p className="text-xs mt-1" style={{ color: 'var(--color-ink-soft)' }}>
                {delta > 0 ? `${delta} ${profile.unit} above goal` : delta < 0 ? `${Math.abs(delta)} ${profile.unit} below goal` : 'At goal'}
              </p>
            )}
          </div>
          <button
            onClick={() => onQuickAdd('weight')}
            className="shrink-0 rounded-full px-4 py-2 text-sm font-medium text-white"
            style={{ backgroundColor: 'var(--color-moss)' }}
          >
            + Weight
          </button>
        </div>

        {chartData.length > 1 && (
          <div className="mt-4">
            <TrailChart data={chartData} goal={goalDisplay} unit={profile.unit} />
          </div>
        )}
      </section>

      {/* Macro rings */}
      <section
        className="rounded-3xl border p-5 mb-4"
        style={{ borderColor: 'var(--color-line)', backgroundColor: 'var(--color-card)' }}
      >
        <div className="flex items-center justify-between mb-4">
          <p className="text-[11px] uppercase tracking-wide" style={{ color: 'var(--color-ink-soft)' }}>
            Today's intake
          </p>
          <button
            onClick={() => onQuickAdd('food')}
            className="rounded-full px-4 py-1.5 text-sm font-medium"
            style={{ backgroundColor: 'var(--color-moss-light)', color: 'var(--color-moss-deep)' }}
          >
            + Food
          </button>
        </div>
        <div className="flex items-center justify-center mb-4">
          <ProgressRing value={totals.calories} target={profile.calorieTarget} label="kcal" size={140} stroke={12} />
        </div>
        <div className="grid grid-cols-3 gap-3">
          <StatCard label="Protein" value={`${Math.round(totals.protein)}`} unit={`/ ${profile.proteinTarget}g`} />
          <StatCard label="Carbs" value={`${Math.round(totals.carbs)}`} unit={`/ ${profile.carbsTarget}g`} />
          <StatCard label="Fat" value={`${Math.round(totals.fat)}`} unit={`/ ${profile.fatTarget}g`} />
        </div>
      </section>

      {todaysFood.length > 0 && (
        <section className="rounded-3xl border p-5" style={{ borderColor: 'var(--color-line)', backgroundColor: 'var(--color-card)' }}>
          <p className="text-[11px] uppercase tracking-wide mb-3" style={{ color: 'var(--color-ink-soft)' }}>
            Logged today
          </p>
          <ul className="space-y-2.5">
            {todaysFood.map((f) => (
              <li key={f.id} className="flex items-center justify-between text-sm">
                <span style={{ color: 'var(--color-ink)' }}>{f.name}</span>
                <span className="font-mono text-xs" style={{ color: 'var(--color-ink-soft)' }}>
                  {f.calories} kcal
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}
