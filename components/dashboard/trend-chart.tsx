'use client'

type Point = {
  date: string
  title: string
  intensity: number
  themes: string[]
}

export function TrendChart({ points }: { points: Point[] }) {
  if (points.length === 0) return null

  return (
    <div>
      <div className="flex items-end gap-2 overflow-x-auto pb-2">
        {points.map((p, i) => {
          const pct = Math.max(6, Math.min(100, (p.intensity / 10) * 100))
          return (
            <div
              key={i}
              className="flex min-w-12 flex-1 flex-col items-center gap-2"
              title={`${p.title}: ${p.intensity}/10`}
            >
              <span className="text-xs font-semibold text-muted-foreground">
                {p.intensity}
              </span>
              <div className="flex h-32 w-full items-end">
                <div
                  className="w-full rounded-t-lg bg-primary/80 transition-all"
                  style={{ height: `${pct}%` }}
                />
              </div>
              <span className="max-w-16 truncate text-center text-[11px] text-muted-foreground">
                {new Date(p.date).toLocaleDateString(undefined, {
                  month: 'short',
                  day: 'numeric',
                })}
              </span>
            </div>
          )
        })}
      </div>
      <p className="mt-2 text-center text-xs text-muted-foreground">
        Emotional intensity over time (0–10)
      </p>
    </div>
  )
}
