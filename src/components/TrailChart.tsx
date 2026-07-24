import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine, Line } from 'recharts'
import { formatDateLabel } from '../lib/util'

interface Point {
  date: string
  weight: number | null
  avg: number | null
}

export default function TrailChart({
  data,
  goal,
  unit,
}: {
  data: Point[]
  goal?: number
  unit: string
}) {
  const values = data.map((d) => d.weight).filter((v): v is number => v != null)
  const min = values.length ? Math.min(...values, goal ?? Infinity) : 0
  const max = values.length ? Math.max(...values, goal ?? -Infinity) : 1
  const pad = Math.max((max - min) * 0.15, 1)

  return (
    <div className="h-48 -mx-2">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 12, right: 16, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="trailFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--color-moss)" stopOpacity={0.28} />
              <stop offset="100%" stopColor="var(--color-moss)" stopOpacity={0} />
            </linearGradient>
          </defs>
          <XAxis
            dataKey="date"
            tickFormatter={formatDateLabel}
            tick={{ fontSize: 10, fill: 'var(--color-ink-soft)', fontFamily: 'var(--font-mono)' }}
            axisLine={{ stroke: 'var(--color-line)' }}
            tickLine={false}
            minTickGap={24}
          />
          <YAxis
            domain={[min - pad, max + pad]}
            tick={{ fontSize: 10, fill: 'var(--color-ink-soft)', fontFamily: 'var(--font-mono)' }}
            axisLine={false}
            tickLine={false}
            width={34}
          />
          <Tooltip
            contentStyle={{
              background: 'var(--color-card)',
              border: '1px solid var(--color-line)',
              borderRadius: 10,
              fontFamily: 'var(--font-mono)',
              fontSize: 12,
            }}
            labelFormatter={(l) => formatDateLabel(l as string)}
            formatter={(value, name) => [
              `${Number(value).toFixed(1)} ${unit}`,
              name === 'avg' ? '7-day trend' : 'logged',
            ]}
          />
          {goal != null && (
            <ReferenceLine
              y={goal}
              stroke="var(--color-amber)"
              strokeDasharray="4 4"
              strokeWidth={1.5}
              label={{ value: 'goal', position: 'insideTopRight', fill: 'var(--color-amber)', fontSize: 10 }}
            />
          )}
          <Area
            type="monotone"
            dataKey="weight"
            stroke="none"
            fill="url(#trailFill)"
            isAnimationActive={false}
            connectNulls
          />
          <Line
            type="monotone"
            dataKey="avg"
            stroke="var(--color-moss-deep)"
            strokeWidth={2}
            dot={false}
            connectNulls
            isAnimationActive={false}
          />
          <Line
            type="monotone"
            dataKey="weight"
            stroke="var(--color-moss)"
            strokeWidth={1.5}
            strokeOpacity={0.55}
            dot={{ r: 2.5, fill: 'var(--color-moss)', strokeWidth: 0 }}
            connectNulls
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}
