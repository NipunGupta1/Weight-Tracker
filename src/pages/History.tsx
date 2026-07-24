import { useMemo, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'
import { db } from '../db/db'
import { displayWeight, formatDateLabel, isoDaysAgo, movingAverage, todayISO } from '../lib/util'
import TrailChart from '../components/TrailChart'
import type { UserProfile } from '../types'

const RANGES = [
  { id: '7', label: '7d', days: 7 },
  { id: '30', label: '30d', days: 30 },
  { id: '90', label: '90d', days: 90 },
  { id: 'all', label: 'All', days: 3650 },
] as const

export default function History({ profile }: { profile: UserProfile }) {
  const [range, setRange] = useState<(typeof RANGES)[number]['id']>('30')
  const days = RANGES.find((r) => r.id === range)!.days
  const since = isoDaysAgo(days)

  const weights = useLiveQuery(() => db.weights.where('date').aboveOrEqual(since).sortBy('date'), [since]) ?? []
  const foods = useLiveQuery(() => db.foods.where('date').aboveOrEqual(since).toArray(), [since]) ?? []

  const chartData = useMemo(() => {
    const values = weights.map((w) => w.weightKg)
    const avg = movingAverage(values, Math.min(7, values.length || 1))
    return weights.map((w, i) => ({
      date: w.date,
      weight: displayWeight(w.weightKg, profile.unit),
      avg: avg[i] != null ? displayWeight(avg[i] as number, profile.unit) : null,
    }))
  }, [weights, profile.unit])

  const calorieByDay = useMemo(() => {
    const map = new Map<string, number>()
    for (const f of foods) map.set(f.date, (map.get(f.date) ?? 0) + f.calories)
    return [...map.entries()]
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([date, calories]) => ({ date, calories }))
  }, [foods])

  const goalDisplay = profile.goalWeightKg != null ? displayWeight(profile.goalWeightKg, profile.unit) : undefined

  const first = weights[0]
  const last = weights[weights.length - 1]
  const change =
    first && last ? Math.round((displayWeight(last.weightKg, profile.unit) - displayWeight(first.weightKg, profile.unit)) * 10) / 10 : null

  return (
    <div className="pb-28 pt-6 px-4 max-w-md mx-auto">
      <h1 className="font-display text-3xl mb-4" style={{ color: 'var(--color-ink)' }}>
        History
      </h1>

      <div className="flex gap-2 mb-5">
        {RANGES.map((r) => (
          <button
            key={r.id}
            onClick={() => setRange(r.id)}
            className="rounded-full px-4 py-1.5 text-sm font-medium border"
            style={{
              borderColor: 'var(--color-line)',
              backgroundColor: range === r.id ? 'var(--color-moss)' : 'var(--color-card)',
              color: range === r.id ? 'white' : 'var(--color-ink-soft)',
            }}
          >
            {r.label}
          </button>
        ))}
      </div>

      <section className="rounded-3xl border p-5 mb-4" style={{ borderColor: 'var(--color-line)', backgroundColor: 'var(--color-card)' }}>
        <div className="flex items-center justify-between mb-2">
          <p className="text-[11px] uppercase tracking-wide" style={{ color: 'var(--color-ink-soft)' }}>
            Weight trail
          </p>
          {change != null && (
            <p className="font-mono text-sm" style={{ color: change <= 0 ? 'var(--color-moss)' : 'var(--color-clay)' }}>
              {change > 0 ? '+' : ''}
              {change} {profile.unit}
            </p>
          )}
        </div>
        {chartData.length > 1 ? (
          <TrailChart data={chartData} goal={goalDisplay} unit={profile.unit} />
        ) : (
          <p className="text-sm py-10 text-center" style={{ color: 'var(--color-ink-soft)' }}>
            Log at least two weigh-ins to see your trail.
          </p>
        )}
      </section>

      <section className="rounded-3xl border p-5" style={{ borderColor: 'var(--color-line)', backgroundColor: 'var(--color-card)' }}>
        <p className="text-[11px] uppercase tracking-wide mb-3" style={{ color: 'var(--color-ink-soft)' }}>
          Calories per day
        </p>
        {calorieByDay.length > 0 ? (
          <div className="h-40 -mx-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={calorieByDay} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                <XAxis
                  dataKey="date"
                  tickFormatter={formatDateLabel}
                  tick={{ fontSize: 10, fill: 'var(--color-ink-soft)', fontFamily: 'var(--font-mono)' }}
                  axisLine={{ stroke: 'var(--color-line)' }}
                  tickLine={false}
                  minTickGap={24}
                />
                <YAxis tick={{ fontSize: 10, fill: 'var(--color-ink-soft)', fontFamily: 'var(--font-mono)' }} axisLine={false} tickLine={false} width={34} />
                <Tooltip
                  contentStyle={{ background: 'var(--color-card)', border: '1px solid var(--color-line)', borderRadius: 10, fontSize: 12 }}
                  labelFormatter={(l) => formatDateLabel(l as string)}
                  formatter={(v) => [`${v} kcal`, 'intake']}
                />
                <Bar dataKey="calories" fill="var(--color-amber)" radius={[4, 4, 0, 0]} isAnimationActive={false} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <p className="text-sm py-10 text-center" style={{ color: 'var(--color-ink-soft)' }}>
            No food logged in this range yet.
          </p>
        )}
      </section>
      <p className="text-[11px] mt-4 text-center" style={{ color: 'var(--color-ink-soft)' }}>
        {todayISO() && 'Day-to-day change is mostly noise — the darker line is your 7-day trend.'}
      </p>
    </div>
  )
}
