export default function StatCard({
  label,
  value,
  unit,
  sub,
  accent = false,
}: {
  label: string
  value: string
  unit?: string
  sub?: string
  accent?: boolean
}) {
  return (
    <div
      className="rounded-2xl border p-4 flex-1"
      style={{ borderColor: 'var(--color-line)', backgroundColor: 'var(--color-card)' }}
    >
      <div className="text-[11px] uppercase tracking-wide" style={{ color: 'var(--color-ink-soft)' }}>
        {label}
      </div>
      <div className="mt-1 flex items-baseline gap-1">
        <span
          className="font-mono text-2xl font-medium"
          style={{ color: accent ? 'var(--color-moss)' : 'var(--color-ink)' }}
        >
          {value}
        </span>
        {unit && (
          <span className="text-xs" style={{ color: 'var(--color-ink-soft)' }}>
            {unit}
          </span>
        )}
      </div>
      {sub && (
        <div className="mt-0.5 text-[11px]" style={{ color: 'var(--color-ink-soft)' }}>
          {sub}
        </div>
      )}
    </div>
  )
}
