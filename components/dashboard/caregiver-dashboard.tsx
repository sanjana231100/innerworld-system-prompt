'use client'

import { useState } from 'react'
import Link from 'next/link'
import useSWR from 'swr'
import Image from 'next/image'
import { Sparkles, BookOpen, Activity, Tag, ChevronLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'
import type { SessionRecord } from '@/lib/types'
import { SessionDetail } from '@/components/dashboard/session-detail'

const fetcher = (url: string) => fetch(url).then((r) => r.json())

export function CaregiverDashboard() {
  const { data, isLoading } = useSWR<{ sessions: SessionRecord[] }>(
    '/api/sessions',
    fetcher,
    { refreshInterval: 15000 },
  )
  const sessions = data?.sessions ?? []
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const selected =
    sessions.find((s) => s.id === selectedId) ?? sessions[0] ?? null

  const totalWorlds = sessions.length
  const avgIntensity =
    totalWorlds > 0
      ? (
          sessions.reduce(
            (sum, s) => sum + (s.insights?.emotional_intensity ?? 0),
            0,
          ) / totalWorlds
        ).toFixed(1)
      : '—'
  const topThemes = countTop(
    sessions.flatMap((s) => s.insights?.themes ?? []),
    5,
  )

  return (
    <main className="mx-auto max-w-6xl px-5 py-6">
      <header className="mb-6 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <span className="flex size-9 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
            <Sparkles className="size-5" />
          </span>
          <span className="font-heading text-xl font-bold tracking-tight">
            InnerWorld
          </span>
        </Link>
        <Button
          render={<Link href="/explore" />}
          nativeButton={false}
          variant="secondary"
          className="rounded-2xl font-bold"
        >
          Open child mode
        </Button>
      </header>

      <div className="mb-6">
        <h1 className="font-heading text-3xl font-bold">Caregiver insights</h1>
        <p className="text-pretty text-muted-foreground">
          Gentle, observational notes from each imaginative session — never
          labels, just understanding.
        </p>
      </div>

      <div className="mb-8 grid gap-4 sm:grid-cols-3">
        <StatCard
          icon={BookOpen}
          label="Worlds shared"
          value={isLoading ? '—' : String(totalWorlds)}
        />
        <StatCard
          icon={Activity}
          label="Avg. emotional intensity"
          value={isLoading ? '—' : `${avgIntensity}/10`}
        />
        <div className="rounded-3xl border border-border bg-card p-5 shadow-sm">
          <p className="mb-3 flex items-center gap-2 text-sm font-semibold text-muted-foreground">
            <Tag className="size-4" />
            Recurring themes
          </p>
          {topThemes.length ? (
            <div className="flex flex-wrap gap-2">
              {topThemes.map((t) => (
                <Badge
                  key={t.label}
                  variant="outline"
                  className="rounded-full px-3 py-1 font-medium"
                >
                  {t.label} · {t.count}
                </Badge>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              Patterns will appear here over time.
            </p>
          )}
        </div>
      </div>

      {isLoading ? (
        <DashboardSkeleton />
      ) : totalWorlds === 0 ? (
        <EmptyState />
      ) : (
        <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
          <aside
            className={cn(
              'flex flex-col gap-3',
              selectedId && 'hidden lg:flex',
            )}
          >
            {sessions.map((s) => (
              <button
                key={s.id}
                onClick={() => setSelectedId(s.id)}
                className={cn(
                  'flex items-center gap-3 rounded-2xl border p-3 text-left transition-colors',
                  selected?.id === s.id
                    ? 'border-primary bg-secondary/60'
                    : 'border-border bg-card hover:bg-secondary/30',
                )}
              >
                <div className="size-14 shrink-0 overflow-hidden rounded-xl bg-secondary">
                  {s.scene_image && (
                    <Image
                      src={s.scene_image || '/placeholder.svg'}
                      alt=""
                      width={56}
                      height={56}
                      className="h-full w-full object-cover"
                      unoptimized
                    />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-heading font-bold">{s.title}</p>
                  <p className="truncate text-sm text-muted-foreground">
                    {s.child_name} ·{' '}
                    {new Date(s.created_at).toLocaleDateString(undefined, {
                      month: 'short',
                      day: 'numeric',
                    })}
                  </p>
                </div>
              </button>
            ))}
          </aside>

          <section
            className={cn(
              'rounded-3xl border border-border bg-card p-6 shadow-sm',
              !selectedId && 'hidden lg:block',
            )}
          >
            {selectedId && (
              <Button
                variant="ghost"
                onClick={() => setSelectedId(null)}
                className="mb-4 -ml-2 lg:hidden"
              >
                <ChevronLeft className="size-4" />
                All worlds
              </Button>
            )}
            {selected && <SessionDetail session={selected} />}
          </section>
        </div>
      )}
    </main>
  )
}

function StatCard({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ElementType
  label: string
  value: string
}) {
  return (
    <div className="rounded-3xl border border-border bg-card p-5 shadow-sm">
      <p className="mb-2 flex items-center gap-2 text-sm font-semibold text-muted-foreground">
        <Icon className="size-4" />
        {label}
      </p>
      <p className="font-heading text-3xl font-bold">{value}</p>
    </div>
  )
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center gap-4 rounded-3xl border-2 border-dashed border-border bg-card/50 p-12 text-center">
      <span className="flex size-14 items-center justify-center rounded-2xl bg-secondary text-primary">
        <BookOpen className="size-7" />
      </span>
      <p className="font-heading text-xl font-bold">No worlds yet</p>
      <p className="max-w-sm text-pretty leading-relaxed text-muted-foreground">
        Once a child shares and brings a world to life, their gentle insights
        will appear here.
      </p>
      <Button
        render={<Link href="/explore" />}
        nativeButton={false}
        className="rounded-2xl font-bold"
      >
        Start a session
      </Button>
    </div>
  )
}

function DashboardSkeleton() {
  return (
    <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
      <div className="flex flex-col gap-3">
        {[0, 1, 2].map((i) => (
          <Skeleton key={i} className="h-20 rounded-2xl" />
        ))}
      </div>
      <Skeleton className="h-96 rounded-3xl" />
    </div>
  )
}

function countTop(items: string[], limit: number) {
  const counts = new Map<string, number>()
  for (const raw of items) {
    const label = raw.trim()
    if (!label) continue
    counts.set(label, (counts.get(label) ?? 0) + 1)
  }
  return [...counts.entries()]
    .map(([label, count]) => ({ label, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, limit)
}
