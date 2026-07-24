export default function ProgressRing({
  value,
  target,
  size = 120,
  stroke = 10,
  label,
  color = 'var(--color-moss)',
}: {
  value: number
  target: number
  size?: number
  stroke?: number
  label: string
  color?: string
}) {
  const radius = (size - stroke) / 2
  const circumference = 2 * Math.PI * radius
  const pct = target > 0 ? Math.min(value / target, 1) : 0
  const offset = circumference * (1 - pct)
  const over = target > 0 && value > target

  return (
    <div className="relative flex flex-col items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={radius} stroke="var(--color-moss-light)" strokeWidth={stroke} fill="none" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={over ? 'var(--color-amber)' : color}
          strokeWidth={stroke}
          fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          style={{ transition: 'stroke-dashoffset 0.4s ease' }}
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className="font-mono text-xl font-medium" style={{ color: 'var(--color-ink)' }}>
          {Math.round(value)}
        </span>
        <span className="text-[10px]" style={{ color: 'var(--color-ink-soft)' }}>
          / {Math.round(target)} {label}
        </span>
      </div>
    </div>
  )
}
